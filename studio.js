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
    tools: '<path d="M4 7h6m4 0h6M4 17h2m4 0h10"/><circle cx="12" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
    focus: '<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/><circle cx="12" cy="12" r="3.2"/>',
    pin: '<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0z"/><circle cx="12" cy="10" r="2"/>',
    ruler: '<path d="m3 15 12-12 6 6L9 21zM8 12l2 2m1-5 2 2m1-5 2 2"/>',
    angle: '<path d="m5 18 11-14M5 18h16M12 18a7 7 0 0 0-3-5.7"/>',
    slice: '<path d="m12 3 9 5-9 5-9-5zm-8 9 8 4.5 8-4.5m-16 4 8 4.5 8-4.5"/>',
    lamp: '<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.6 1.6m11 11L19 19M5 19l1.6-1.6m11-11L19 5"/>',
    close: '<path d="m6 6 12 12m0-12L6 18"/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    speaker: '<path d="M11 5 6 9H3v6h3l5 4zM15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
    silent: '<path d="M11 5 6 9H3v6h3l5 4zM16 9l5 6m0-6-5 6"/>',
    share: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.4m-7.6 6.8 7.6 4.4"/>',
    pen: '<path d="m4 20 4.3-1 9.8-9.8-3.3-3.3L5 15.7zM13.6 5.4l2-2a2.2 2.2 0 0 1 3.1 0l1.9 1.9a2.2 2.2 0 0 1 0 3.1l-2 2"/>'
  };
  function addIcons(scope) {
    scope.querySelectorAll('[data-icon]').forEach(el => {
      el.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + icons[el.dataset.icon] + '</svg>';
    });
  }
  addIcons(document);

  const items = window.SPECIMEN_COLLECTION;
  const catalogBase = document.baseURI;
  const baseTag = document.querySelector('base');
  if (baseTag) baseTag.href = catalogBase;
  function urlItem() {
    if (!baseTag) return items[0];
    const url = new URL(location.href);
    const variant = url.searchParams.get('model');
    if (variant) {
      const found = items.find(item => item.file.replace(/\.[^.]+$/,'') === variant);
      if (found) return found;
    }
    const path = url.pathname.replace(/index\.html$/, '');
    return items.find(item => item.entry && new URL(item.entry,catalogBase).pathname === path) || items[0];
  }
  if (window.SPECIMEN_EMBEDDED_IMAGES) {
    for (const item of items) {
      for (const field of ['image','rear','thumbnail','rearThumbnail']) {
        if (item[field]) item[field] = window.SPECIMEN_EMBEDDED_IMAGES[item[field]];
      }
    }
  }
  const canvas = byId('viewport');
  const sketch = byId('sketch-layer');
  const notice = byId('notice');
  const preset = byId('preset');
  const initialView = new Option('标本视角', 'specimen');
  preset.add(initialView, 1);
  let viewer, notebook, active, downloadUrl, changing = false, spinning = false, locked = false;
  let sketching = false, sketchDrawing = false, sketchContext;
  const formatNumber = new Intl.NumberFormat('zh-CN');
  const setText = (id, text) => { byId(id).textContent = text; };
  const toolsPanel = byId('observation-panel');
  const toolsToggle = byId('observation-toggle');
  const toolButtons = Array.from(toolsPanel.querySelectorAll('[data-tool]'));
  const keyboardTarget = byId('keyboard-target');
  const pointTools = new Set(['focus','mark','distance','angle','annotate']);
  const drawTool = 'draw';
  const keyboardPosition = {x:0.5, y:0.5};
  let selectedTool = 'orbit', pickMessage = '';

  function resizeSketch() {
    if (!sketch) return;
    const rect = canvas.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 3);
    const width = Math.max(1, Math.round(rect.width * ratio));
    const height = Math.max(1, Math.round(rect.height * ratio));
    if (sketch.width === width && sketch.height === height) return;
    const old = sketch.width && sketch.height ? sketch.toDataURL() : null;
    sketch.width = width; sketch.height = height;
    sketch.style.width = rect.width + 'px'; sketch.style.height = rect.height + 'px';
    sketchContext = sketch.getContext('2d');
    sketchContext.setTransform(ratio, 0, 0, ratio, 0, 0);
    if (old) { const img = new Image(); img.onload = () => sketchContext.drawImage(img, 0, 0, rect.width, rect.height); img.src = old; }
  }

  function setDrawing(enabled) {
    sketching = !!enabled;
    if (sketch) sketch.classList.toggle('active', sketching);
    if (sketching) resizeSketch();
  }

  function clearSketch() {
    if (!sketchContext || !sketch) return;
    const rect = canvas.getBoundingClientRect();
    sketchContext.clearRect(0, 0, rect.width, rect.height);
  }

  function drawPoint(event) {
    if (!sketching || locked || !sketchContext) return;
    const rect = sketch.getBoundingClientRect();
    const x = event.clientX - rect.left, y = event.clientY - rect.top;
    const size = Number(byId('brush-size')?.value || 8);
    const opacity = Number(byId('brush-opacity')?.value || 80) / 100;
    sketchContext.lineWidth = size;
    sketchContext.lineCap = 'round'; sketchContext.lineJoin = 'round';
    sketchContext.strokeStyle = `rgba(184,57,49,${opacity})`;
    if (!sketchDrawing) { sketchContext.beginPath(); sketchContext.moveTo(x, y); sketchDrawing = true; }
    else sketchContext.lineTo(x, y);
    sketchContext.stroke();
  }
  sketch?.addEventListener('pointerdown', event => { if (!sketching || locked) return; event.preventDefault(); sketchDrawing = false; sketch.setPointerCapture(event.pointerId); drawPoint(event); });
  sketch?.addEventListener('pointermove', drawPoint);
  sketch?.addEventListener('pointerup', () => { sketchDrawing = false; });
  sketch?.addEventListener('pointercancel', () => { sketchDrawing = false; });
  window.addEventListener('resize', resizeSketch);

  function showToolOptions(expanded) {
    byId('tool-options').hidden = !expanded;
    byId('tool-menu').setAttribute('aria-expanded', String(expanded));
  }

  function describeTool(state) {
    switch (selectedTool) {
      case 'focus': return '点选表面以居中放大，可继续拖动旋转。';
      case 'mark': return '点选表面，临时编号对照。已有 ' + state.observations.length + ' 处。';
      case 'annotate': return '点选要记录的标本表面。';
      case 'section': return '沿选定轴裁切表面网格。此标本没有内部组织数据。';
      case 'light': return '调节侧光强度，观察表面纹理与起伏。';
      case 'draw': return '在当前屏幕视图上画圈或写字，截图时会一并保存。';
      case 'distance':
      case 'angle': {
        const angle = selectedTool === 'angle';
        const latest = state.measurements.filter(m => m.type === selectedTool).pop();
        const result = latest ? (angle ? '夹角 ' + latest.value.toFixed(1) + '°。' :
          '直线距离占包围盒对角线的 ' + latest.value.toFixed(2) + '%。') : '';
        const prompts = angle ? ['依次选起点、顶点、终点。','已选起点。请选择角的顶点。','已选顶点。请选择终点。'] :
          ['请选择起点。','已选起点。请选择终点。'];
        return result + prompts[state.pending] + (angle ? '' : ' 未标定实物尺寸。');
      }
      default: return '请选择观察工具。';
    }
  }
  function syncToolPanel(state) {
    if (!state) return;
    const temporary = byId('temporary-notes');
    temporary.hidden = selectedTool !== 'mark' || !state.observations.length;
    if (temporary.childElementCount > state.observations.length) temporary.replaceChildren();
    for (const mark of state.observations.slice(temporary.childElementCount)) {
      const label = document.createElement('label');
      label.textContent = '临时 ' + mark.id;
      const input = document.createElement('input');
      input.type = 'text';
      input.maxLength = 180;
      input.placeholder = '记录这处所见（仅本次）';
      label.append(input);
      temporary.append(label);
    }
    for (const button of toolButtons) {
      button.setAttribute('aria-pressed', String(button.dataset.tool === selectedTool));
    }
    const selected = toolButtons.find(button => button.dataset.tool === selectedTool);
    const menu = byId('tool-menu');
    menu.hidden = !selected;
    if (selected) {
      menu.firstElementChild.textContent = selected.textContent;
      menu.setAttribute('aria-label', '当前为' + selected.textContent + '，更换观察工具');
    }
    byId('stage').classList.toggle('picking', pointTools.has(selectedTool));
    const annotating = selectedTool === 'annotate';
    byId('add-annotation').setAttribute('aria-pressed', String(annotating));
    byId('add-annotation').querySelector('span').textContent = annotating ? '取消选点' : '新建标签';
    if (byId('annotation-cue').hidden === annotating) byId('annotation-cue').hidden = !annotating;
    if (annotating) setText('annotation-cue', pickMessage || describeTool(state));
    byId('section-controls').hidden = selectedTool !== 'section';
    byId('light-controls').hidden = selectedTool !== 'light';
    byId('draw-controls').hidden = selectedTool !== drawTool;
    byId('section-axis').value = state.section.axis;
    byId('section-depth').value = Math.round(state.section.fraction * 100);
    byId('section-thickness').value = Math.round((state.section.thickness || 0) * 100);
    byId('side-light').value = Math.round(state.sideLight * 100);
    setText('section-value', byId('section-depth').value + '%');
    setText('section-thickness-value', byId('section-thickness').value ? byId('section-thickness').value + '%' : '表面');
    setText('light-value', byId('side-light').value + '%');
    byId('clear-observations').hidden = selectedTool !== 'mark';
    byId('clear-observations').disabled = !state.observations.length;
    byId('clear-measurements').hidden = !['angle','distance'].includes(selectedTool);
    byId('clear-measurements').disabled = !state.pending && !state.measurements.length;
    const message = pickMessage || describeTool(state);
    if (byId('tool-hint').textContent !== message) setText('tool-hint', message);
  }
  function hideKeyboardTarget() {
    keyboardTarget.hidden = true;
    keyboardPosition.x = keyboardPosition.y = 0.5;
  }
  function selectTool(next) {
    if (!viewer || !active || changing) return;
    const previous = selectedTool;
    selectedTool = next;
    pickMessage = '';
    hideKeyboardTarget();
    const state = viewer.getToolState();
    if (previous === 'section') viewer.setSection(false, state.section.axis, state.section.fraction, state.section.thickness);
    if (previous === 'light') viewer.setSideLight(0);
    if (previous === drawTool) setDrawing(false);
    viewer.setTool(pointTools.has(next) ? next : 'orbit');
    if (next !== 'orbit') setSpin(false);
    if (next === 'section') viewer.setSection(true, state.section.axis, state.section.fraction, state.section.thickness);
    if (next === 'light') viewer.setSideLight(.65);
    if (next === drawTool) setDrawing(true);
    showToolOptions(next === 'orbit' || canvas.clientWidth > 600 && canvas.clientHeight > 400);
    syncToolPanel(viewer.getToolState());
  }
  function showTools(open) {
    if (!open) selectTool('orbit');
    toolsPanel.hidden = !open;
    toolsToggle.setAttribute('aria-expanded', String(open));
    if (open) { showToolOptions(true); syncToolPanel(viewer.getToolState()); }
  }
  toolsToggle.onclick = () => {
    if (selectedTool === 'annotate') selectTool('orbit');
    byId('display-menu').open = false;
    showTools(toolsPanel.hidden);
  };
  byId('add-annotation').onclick = event => {
    if (!viewer || !active || changing) return;
    const next = selectedTool === 'annotate' ? 'orbit' : 'annotate';
    showTools(false);
    byId('display-menu').open = false;
    selectTool(next);
    if (event.detail === 0 && next === 'annotate') canvas.focus({preventScroll:true});
  };
  byId('display-menu').addEventListener('toggle', () => {
    if (byId('display-menu').open && active) showTools(false);
  });
  document.addEventListener('pointerdown', event => {
    const display = byId('display-menu');
    if (display.open && !display.contains(event.target)) display.open = false;
  });
  for (const button of toolButtons) button.onclick = event => {
    selectTool(button.dataset.tool === selectedTool ? 'orbit' : button.dataset.tool);
    if (event.detail === 0 && pointTools.has(selectedTool)) canvas.focus({preventScroll:true});
    else if (byId('tool-options').hidden) byId('tool-menu').focus({preventScroll:true});
  };
  byId('tool-menu').onclick = () => {
    showToolOptions(byId('tool-options').hidden);
    if (!byId('tool-options').hidden) toolButtons.find(b => b.dataset.tool === selectedTool)?.focus({preventScroll:true});
  };
  byId('clear-observations').onclick = () => { pickMessage = ''; viewer.clearObservations(); };
  byId('clear-measurements').onclick = () => { pickMessage = ''; viewer.clearMeasurements(); };
  function updateSection() {
    const thickness = Number(byId('section-thickness').value) / 100;
    viewer.setSection(true, byId('section-axis').value, Number(byId('section-depth').value) / 100, thickness);
  }
  byId('section-axis').onchange = byId('section-depth').oninput = updateSection;
  byId('section-thickness').oninput = () => {
    const value = Number(byId('section-thickness').value);
    setText('section-thickness-value', value ? value + '%' : '表面');
    updateSection();
  };
  byId('side-light').oninput = () => viewer.setSideLight(Number(byId('side-light').value) / 100);
  canvas.addEventListener('specimen-tools', event => syncToolPanel(event.detail));
  canvas.addEventListener('specimen-pick', event => {
    const {status, tool} = event.detail;
    if (!pointTools.has(selectedTool)) return;
    if (tool === 'annotate' && status === 'hit') {
      notebook.create(event.detail.point);
      return;
    }
    pickMessage = status === 'miss' ? '此处没有可见表面，请在标本上重新选点。' :
      status === 'duplicate' ? '选点重合，请选择不同的位置。' :
      status === 'hit' && tool === 'focus' ? '已聚焦。可继续选点，或按复位查看整体。' : '';
    syncToolPanel(viewer.getToolState());
  });
  canvas.addEventListener('pointerdown', hideKeyboardTarget);
  canvas.addEventListener('blur', hideKeyboardTarget);
  byId('stage').addEventListener('keydown', event => {
    if (event.key !== 'Escape' || byId('annotation-dialog').open) return;
    if (byId('display-menu').open) {
      byId('display-menu').open = false;
      byId('display-menu').querySelector('summary').focus();
      event.preventDefault();
      return;
    }
    if (selectedTool === 'annotate') {
      selectTool('orbit');
      byId('add-annotation').focus();
      event.preventDefault();
    } else if (!toolsPanel.hidden) {
      showTools(false);
      toolsToggle.focus();
      event.preventDefault();
    } else if (byId('stage').classList.contains('is-fullscreen')) {
      setWindowMode(false);
      event.preventDefault();
    }
  });
  canvas.addEventListener('keydown', event => {
    if (!pointTools.has(selectedTool)) return;
    const deltas = {ArrowLeft:[-1,0], ArrowRight:[1,0], ArrowUp:[0,-1], ArrowDown:[0,1]};
    const delta = deltas[event.key];
    if (!delta && event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    const rect = canvas.getBoundingClientRect();
    if (delta) {
      const step = event.shiftKey ? 16 : 4;
      keyboardPosition.x = Math.max(.005, Math.min(.995, keyboardPosition.x + delta[0] * step / rect.width));
      keyboardPosition.y = Math.max(.005, Math.min(.995, keyboardPosition.y + delta[1] * step / rect.height));
    }
    keyboardTarget.hidden = false;
    keyboardTarget.style.left = (keyboardPosition.x * 100) + '%';
    keyboardTarget.style.top = (keyboardPosition.y * 100) + '%';
    if (!delta) viewer.pickAt(rect.left + keyboardPosition.x * rect.width, rect.top + keyboardPosition.y * rect.height);
  });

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
    if (library) { stopName(); if (active) showTools(false); byId('display-menu').open = false; setSpin(false); renderCollection(); }
    else if (viewer) viewer.resize();
  }
  function navigateSection(library) {
    if (baseTag && library !== (location.hash === '#library')) {
      const url = new URL(location.href);
      url.hash = library ? 'library' : '';
      history.pushState(null, '', url);
    }
    section(library);
    if (!library && !active && !changing) openItem(urlItem(), false);
    window.scrollTo(0, 0);
  }
  byId('show-studio').onclick = () => navigateSection(false);
  byId('show-library').onclick = byId('switch-model').onclick = () => navigateSection(true);
  function renderCollection() {
    setText('library-count', items.length + ' 个模型可供观察');
    const collection = byId('collection');
    collection.replaceChildren();
    for (const item of items) {
      const link = baseTag && item.entry && !item.local;
      const card = document.createElement(link ? 'a' : 'button');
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
      card.querySelector('small').textContent = item.libraryLabel || item.origin;
      if (link) {
        card.href = new URL(item.entry, catalogBase).href;
      } else {
        card.type = 'button';
        card.onclick = () => { navigateSection(false); openItem(item); };
      }
      collection.append(card);
    }
  }
  function setSpin(enabled) {
    if (enabled && selectedTool !== 'orbit') selectTool('orbit');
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
  let studyItem;
  function showDetails(item, info) {
    setText('specimen-code', item.code);
    setText('specimen-variant', item.origin);
    setText('view-id', item.code);
    setText('title', item.title);
    setText('subtitle', item.subtitle);
    const study = item.study || {};
    setText('study-system', study.system || (item.local ? '本地标本' : '大体形态'));
    setText('study-overview', study.overview || '旋转标本观察整体轮廓，将不同表面的形态与颜色对照记录。');
    const points = study.points || ['先从正面辨认外形，再转到背面寻找可对照的部位。', '放大局部，用标签记录位置与所见。'];
    byId('study-points').replaceChildren(...points.map(text => {
      const p = document.createElement('li'); p.textContent = text; return p;
    }));
    setText('study-limit', study.limit || '此视图未作实物尺度标定。测距显示模型中的相对距离。');
    setText('vertices', info ? formatNumber.format(info.vertices) : '—');
    setText('triangles', info ? formatNumber.format(info.triangles) : '—');
    setText('format', item.file.split('.').pop().toUpperCase());
    setText('material', info ? (info.textured ? '图像纹理' : '模型着色') : '—');
    const sizes = new Set();
    if (info) viewer.model.traverse(node => {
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
    byId('source-preview').closest('.source-photos').hidden = !item.image;
    document.querySelector('.reference-heading').hidden = !item.image;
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
    byId('share-model').hidden = !item.qr;
    byId('open-structures').hidden = !(item.buffer === 'REFERENCE_B64' && window.AXIAL_STRUCTURES?.length);
    if (item !== studyItem) {
      studyItem = item;
      window.SpecimenLearning?.render(item);
      window.SpecimenResources?.render(item);
    }
  }
  let queuedOpen;
  async function openItem(item, updateURL = true) {
    stopName();
    if (!viewer) { active = item; showDetails(item); section(false); return; }
    if (changing) { queuedOpen = {item, updateURL}; return; }
    changing = true;
    if (locked) setLocked(false);
    byId('add-annotation').disabled = true;
    toolsToggle.disabled = true;
    toolsPanel.inert = true;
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
      const noteIdentity = await window.specimenNoteIdentity(item, bytes);
      const info = await viewer.loadBytes(bytes,item.file,item.companions || []);
      if (item.local && !items.includes(item)) items.push(item);
      active = item;
      selectedTool = 'orbit';
      pickMessage = '';
      hideKeyboardTarget();
      toolsPanel.hidden = true;
      toolsToggle.setAttribute('aria-expanded','false');
      syncToolPanel(viewer.getToolState());
      notebook.setModel(noteIdentity);
      if (downloadUrl) URL.revokeObjectURL(downloadUrl);
      downloadUrl = item.link && (window[item.buffer] || location.protocol === 'file:') ? URL.createObjectURL(new Blob([bytes], {type:'model/gltf-binary'})) : null;
      showDetails(item,info);
      setWire(false);
      resetView();
      notice.hidden = true;
      document.title = item.title + ' · 形态标本室';
      if (item.entry && updateURL && urlItem() !== item && !queuedOpen) history.pushState(null,'',new URL(item.entry,catalogBase));
    } catch (error) {
      const reason = '载入失败。' + (error.message || '请检查文件格式。');
      if (active) { notice.hidden = true; toast(reason); }
      else notice.textContent = reason;
    } finally {
      changing = false;
      toolsToggle.disabled = !active;
      byId('add-annotation').disabled = !active;
      toolsPanel.inert = false;
      if (queuedOpen) {
        const next = queuedOpen;
        queuedOpen = null;
        openItem(next.item, next.updateURL);
      }
    }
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

  const backgroundPresets = {light: '#e4e8df', dark: '#1e2b2a', neutral: '#c9cfca'};
  function setBackground(value, persist = true) {
    const color = backgroundPresets[value] || value;
    if (!/^#[0-9a-f]{6}$/i.test(color)) return;
    byId('stage').style.setProperty('--viewer-bg', color);
    byId('background-color').value = color;
    byId('stage').dataset.background = backgroundPresets[value] ? value : 'custom';
    if (persist) try { localStorage.setItem('specimen-atlas.viewer-bg', color); } catch {}
  }
  document.querySelectorAll('[data-background]').forEach(button => { button.onclick = () => setBackground(button.dataset.background); });
  byId('background-color').oninput = event => setBackground(event.target.value);
  try { setBackground(localStorage.getItem('specimen-atlas.viewer-bg') || 'light', false); } catch { setBackground('light', false); }

  const voiceButton = byId('voice-toggle');
  const nameAudio = new Audio();
  nameAudio.preload = 'none';
  let muted = false, playback = 0;
  try { muted = localStorage.getItem('specimen-atlas.muted') === 'true'; } catch {}
  function stopName() {
    playback++;
    nameAudio.pause();
    window.speechSynthesis?.cancel();
  }
  function updateVoiceButton() {
    const label = muted ? '已静音，点击恢复中英文播报' : '点标本听中英文名称，点此静音';
    voiceButton.title = label;
    voiceButton.setAttribute('aria-label', label);
    voiceButton.setAttribute('aria-pressed', String(muted));
    voiceButton.firstElementChild.dataset.icon = muted ? 'silent' : 'speaker';
    document.querySelector('.touch-hint').textContent = muted ? '单指转动 · 双指缩放' : '拖动旋转 · 点按听名';
    addIcons(voiceButton);
  }
  function speakName() {
    if (!active || muted || locked || changing) return;
    stopName();
    const turn = playback, item = active;
    function synthesize() {
      if (turn !== playback) return;
      if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
        toast('此浏览器未能播放语音，可在标本标题查看名称。'); return;
      }
      const say = (text, lang) => {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = lang;
        utterance.rate = .9;
        speechSynthesis.speak(utterance);
      };
      say(item.title.split(' · ')[0], 'zh-CN');
      if (item.subtitle && !item.local) say(item.subtitle, 'en-US');
    }
    if (item.audio) {
      const src = new URL(item.audio, catalogBase).href;
      if (nameAudio.src !== src) nameAudio.src = src;
      nameAudio.currentTime = 0;
      nameAudio.play().catch(error => { if (error.name !== 'AbortError') synthesize(); });
    } else synthesize();
  }
  updateVoiceButton();
  voiceButton.onclick = () => {
    muted = !muted;
    try { localStorage.setItem('specimen-atlas.muted', String(muted)); } catch {}
    updateVoiceButton();
    if (muted) stopName(); else speakName();
  };
  canvas.addEventListener('specimen-surface-tap', () => { if (selectedTool === 'orbit') speakName(); });
  window.addEventListener('pagehide', stopName);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopName(); });

  const lockSiblings = [];
  function setLocked(value) {
    if (locked === !!value) return;
    locked = !!value;
    document.body.classList.toggle('page-locked', locked);
    document.documentElement.classList.toggle('view-locked', locked);
    byId('stage').classList.toggle('is-locked', locked);
    byId('lock-overlay').hidden = !locked;
    byId('lock-view').setAttribute('aria-pressed', String(locked));
    byId('lock-view').title = locked ? '已锁定' : '锁定视图';
    byId('lock-view').setAttribute('aria-label', locked ? '已锁定' : '锁定视图');
    if (viewer?.controls) viewer.controls.enabled = !locked;
    if (locked) {
      setSpin(false);
      stopName();
      byId('unlock-view').focus({preventScroll:true});
      // Keep the frame visible. Only the unlock control remains interactive.
      for (let node = byId('lock-overlay'); node !== document.body; node = node.parentElement) {
        for (const sibling of node.parentElement.children) {
          if (sibling !== node && !sibling.inert && !sibling.matches('script,style,link')) {
            sibling.inert = true;
            lockSiblings.push(sibling);
          }
        }
      }
    } else {
      for (const sibling of lockSiblings.splice(0)) sibling.inert = false;
      byId('lock-view').focus({preventScroll:true});
    }
  }
  document.addEventListener('keydown', event => {
    if (locked && !['Enter',' '].includes(event.key)) event.preventDefault();
    if (locked && event.target !== byId('unlock-view')) event.stopImmediatePropagation();
  }, true);
  byId('lock-view').onclick = () => { if (active && !changing) setLocked(true); };
  byId('unlock-view').onclick = () => setLocked(false);

  // Use the laid-out text ranges so wrapped or scrolled Chinese notes are captured at their screen positions.
  function drawNoteText(context, element, rect) {
    const box = element.getBoundingClientRect();
    if (!box.width || !box.height || !element.firstChild) return;
    const style = getComputedStyle(element);
    const content = element.firstChild;
    const range = document.createRange();
    context.save();
    context.beginPath();
    context.rect(box.left-rect.left, box.top-rect.top, box.width, box.height);
    context.clip();
    context.font = style.fontWeight + ' ' + style.fontSize + ' ' + style.fontFamily;
    context.fillStyle = style.color;
    context.textBaseline = 'middle';
    context.strokeStyle = 'rgba(255,255,255,.9)';
    context.lineWidth = 2;
    const truncated = style.textOverflow === 'ellipsis' && element.scrollWidth > element.clientWidth;
    const end = box.right - (truncated ? context.measureText('…').width : 0);
    let offset = 0;
    for (const character of content.textContent) {
      range.setStart(content,offset);
      offset += character.length;
      range.setEnd(content,offset);
      const glyph = range.getBoundingClientRect();
      if (glyph.top >= box.bottom) break;
      if (glyph.bottom <= box.top || !glyph.width) continue;
      const overflow = truncated && glyph.right > end;
      const x = (overflow ? end : glyph.left)-rect.left, y = glyph.top+glyph.height/2-rect.top;
      context.strokeText(overflow ? '…' : character,x,y);
      context.fillText(overflow ? '…' : character,x,y);
      if (overflow) break;
    }
    context.restore();
  }

  function captureViewport() {
    if (!viewer || !canvas) return;
    resizeSketch();
    const rect = canvas.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const out = document.createElement('canvas'); out.width = Math.max(1, Math.round(rect.width * ratio)); out.height = Math.max(1, Math.round(rect.height * ratio));
    const context = out.getContext('2d');
    context.fillStyle = getComputedStyle(byId('stage')).getPropertyValue('--viewer-bg').trim() || '#e4e8df'; context.fillRect(0, 0, out.width, out.height);
    context.drawImage(canvas, 0, 0, out.width, out.height);
    context.save();
    context.scale(ratio,ratio);
    for (const anchor of byId('annotation-layer').querySelectorAll('.annotation-anchor:not([hidden])')) {
      const pin = anchor.querySelector('.annotation-pin');
      const pinRect = pin.getBoundingClientRect();
      const x = pinRect.left + pinRect.width/2 - rect.left, y = pinRect.top + pinRect.height/2 - rect.top;
      const line = anchor.querySelector('.annotation-line').getBoundingClientRect();
      context.fillStyle = getComputedStyle(pin,'::before').backgroundColor;
      context.fillRect(line.left-rect.left,line.top-rect.top,line.width,line.height);
      context.beginPath(); context.arc(x,y,13,0,Math.PI*2); context.fill();
      context.strokeStyle='#fff'; context.lineWidth=2; context.stroke();
      context.fillStyle='#fff'; context.font='700 13px sans-serif'; context.textBaseline='middle'; context.textAlign='center';
      context.fillText(pin.textContent,x,y); context.textAlign='left';
      for (const text of anchor.querySelectorAll('.annotation-caption span,.annotation-preview,.annotation-body')) drawNoteText(context,text,rect);
    }
    context.restore();
    if (sketch && sketch.width) context.drawImage(sketch, 0, 0, out.width, out.height);
    const url = out.toDataURL('image/png');
    byId('screenshot-image').src = url;
    byId('screenshot-download').href = url;
    byId('screenshot-download').download = (active?.code || 'specimen') + '-observation.png';
    byId('screenshot-dialog').showModal();
  }
  byId('screenshot').onclick = captureViewport;
  byId('close-screenshot').onclick = () => byId('screenshot-dialog').close();
  byId('screenshot-dialog').onclick = event => { if (event.target === byId('screenshot-dialog')) byId('screenshot-dialog').close(); };
  byId('clear-sketch').onclick = clearSketch;
  byId('brush-size').oninput = event => setText('brush-size-value', event.target.value + 'px');
  byId('brush-opacity').oninput = event => setText('brush-opacity-value', event.target.value + '%');

  async function shareCurrent() {
    if (!active) return;
    const url = new URL(active.entry || location.href, catalogBase).href;
    const data = {title: active.title + ' · 形态标本室', text: active.title + ' · ' + (active.subtitle || ''), url};
    try {
      if (navigator.share) { await navigator.share(data); return; }
      await navigator.clipboard.writeText(url);
      toast('标本链接已复制，可粘贴到微信或 QQ 分享。');
    } catch (error) {
      if (error?.name === 'AbortError') return;
      try { await navigator.clipboard.writeText(url); toast('标本链接已复制，可粘贴到微信或 QQ 分享。'); }
      catch { toast('请复制当前页面地址后分享：' + url); }
    }
  }
  byId('share-link').onclick = shareCurrent;

  if (window.SpecimenResources) {
    window.SpecimenResources.init({getItem: () => active || studyItem});
  } else {
    byId('assistant-pet').onclick = () => toast('学习助手未载入，刷新页面可重试。');
  }
  if (!window.SpecimenLearning) byId('learning-panel').textContent = '学习资料未载入，刷新页面可重试。';
  function syncFullscreen() {
    const on = !!document.fullscreenElement || byId('stage').classList.contains('is-fullscreen');
    const label = on ? '退出全屏' : '全屏观察';
    byId('fullscreen').title = label;
    byId('fullscreen').setAttribute('aria-label',label);
    byId('fullscreen').setAttribute('aria-pressed', String(on));
  }
  function setWindowMode(on) {
    byId('stage').classList.toggle('is-fullscreen', on);
    document.documentElement.classList.toggle('viewer-expanded',on);
    syncFullscreen();
    byId('fullscreen').focus({preventScroll:true});
  }
  byId('fullscreen').onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (byId('stage').classList.contains('is-fullscreen')) setWindowMode(false);
      else if (byId('stage').requestFullscreen && document.fullscreenEnabled) await byId('stage').requestFullscreen();
      else setWindowMode(true);
    } catch { setWindowMode(true); }
  };
  document.addEventListener('fullscreenchange', syncFullscreen);
  function showPhoto(rear) {
    if (!active?.image) return;
    setText('photo-kind', active.code + ' · ' + active.origin);
    const title = rear ? (active.rearTitle || '背面参考图') : active.imageTitle;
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
  byId('share-model').onclick = () => {
    if (!active?.qr) return;
    const uri = new URL(active.qr, catalogBase);
    byId('qr-image').src = uri;
    byId('qr-download').href = uri;
    byId('qr-download').download = active.code + '-二维码.png';
    setText('qr-caption', active.title);
    byId('qr-dialog').showModal();
  };
  byId('close-qr').onclick = () => byId('qr-dialog').close();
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
  const initialItem = baseTag ? urlItem() : items.find(item => item.code === document.documentElement.dataset.specimen) || items[0];
  if (baseTag) window.addEventListener('popstate', () => {
    if (location.hash === '#library') { section(true); return; }
    const item = urlItem();
    if (active !== item || changing) openItem(item, false);
    else section(false);
  });
  showDetails(initialItem);
  try {
    viewer = new SpecimenViewer(canvas, {preserveDrawingBuffer: true});
    resizeSketch();
    notebook = new SpecimenNotebook(viewer, () => {
      showTools(false);
      byId('display-menu').open = false;
      setSpin(false);
    });
    if (baseTag && location.hash === '#library') section(true);
    else openItem(initialItem,false).then(() => {
      if (active && location.hash === '#back') chooseView('back');
    });
  } catch {
    active = initialItem;
    section(baseTag && location.hash === '#library');
    notice.textContent = '当前浏览器未能开启三维视图，可先查看下方参考图像。';
    for (const id of ['solid','wire','spin','zoom-out','zoom-in','fit','preset','view-front','view-back','add-annotation','observation-toggle']) byId(id).disabled = true;
  }
})();
