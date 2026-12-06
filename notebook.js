/* Notes use model-local coordinates. Store each note separately so different tabs
   can add observations to the same specimen without overwriting one another. */
(() => {
  'use strict';
  const el = id => document.getElementById(id);
  const usablePoint = point => Array.isArray(point) && point.length === 3 && point.every(Number.isFinite);
  const uid = () => globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);

  async function fileIdentity(item, bytes) {
    if (!item.local) return 'catalog/' + (item.annotationModel || item.link || item.file);
    if (item.annotationModel) return item.annotationModel;
    // Companion binaries may contain the geometry even if the main glTF is identical.
    const sha = async data => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', data)), n => n.toString(16).padStart(2, '0')).join('');
    try {
      const parts = [item.file.split('.').pop().toLowerCase(), await sha(bytes)];
      for (const file of [...item.companions].sort((a, b) => a.name.localeCompare(b.name))) {
        parts.push(file.name, await sha(await file.arrayBuffer()));
      }
      item.annotationModel = 'import/' + await sha(new TextEncoder().encode(JSON.stringify(parts)));
    } catch {
      item.annotationModel = 'session/' + uid();
    }
    return item.annotationModel;
  }

  class SpecimenNotebook {
    constructor(viewer, onOpen) {
      this.viewer = viewer;
      this.onOpen = onOpen;
      this.shelves = new Map();
      this.dialog = el('annotation-dialog');
      this.form = el('annotation-form');
      this.title = el('annotation-title');
      this.note = el('annotation-note');
      this.read = el('annotation-read');
      this.list = el('annotation-list');
      this.viewer.canvas.addEventListener('specimen-annotation-open', e => this.open(e.detail.id));
      this.form.addEventListener('submit', e => { e.preventDefault(); this.save(); });
      for (const field of [this.title, this.note]) field.addEventListener('input', () => field.setCustomValidity(''));
      el('annotation-close').onclick = () => this.dialog.close();
      el('annotation-cancel').onclick = () => this.cancel();
      el('annotation-edit').onclick = () => this.edit();
      el('annotation-delete').onclick = () => this.remove();
      this.dialog.addEventListener('close', () => {
        this.draft = null;
        this.current = null;
        this.confirmDelete = false;
        if (!this.key || this.dialog.open) return;
        const previous = this.opener;
        const target = previous?.isConnected && previous.getClientRects().length ? previous : el('add-annotation');
        target?.focus({preventScroll:true});
      });
      window.addEventListener('storage', event => this.otherTab(event));
    }

    valid(row) {
      return row && typeof row.id === 'string' && row.id.length > 0 && typeof row.title === 'string' &&
        typeof row.note === 'string' && Number.isFinite(row.created) && usablePoint(row.point);
    }

    setModel(key) {
      if (this.dialog.open) this.dialog.close();
      this.key = key;
      this.prefix = 'specimen-atlas.surface.v1/' + encodeURIComponent(key) + '/';
      this.persistent = !key.startsWith('session/');
      if (!this.shelves.has(key)) this.shelves.set(key, new Map());
      this.rows = this.shelves.get(key);
      if (this.persistent) {
        try {
          const restored = new Map();
          for (let i = 0; i < localStorage.length; i++) {
            const storageKey = localStorage.key(i);
            if (!storageKey?.startsWith(this.prefix)) continue;
            try {
              const row = JSON.parse(localStorage.getItem(storageKey));
              if (this.valid(row) && storageKey === this.prefix + row.id) restored.set(row.id, row);
            } catch { /* Ignore a damaged record and keep the other notes. */ }
          }
          // A previous failed write remains readable throughout this visit.
          for (const [id, row] of this.rows) if (row.unsaved) restored.set(id, row);
          this.shelves.set(key, this.rows = restored);
        } catch { this.persistent = false; }
      }
      this.render();
    }

    otherTab(event) {
      if (!this.key || (event.key !== null && !event.key.startsWith(this.prefix))) return;
      if (event.key === null) {
        this.rows.clear();
      } else {
        const id = event.key.slice(this.prefix.length);
        if (event.newValue === null) this.rows.delete(id);
        else {
          try {
            const row = JSON.parse(event.newValue);
            if (!this.valid(row) || row.id !== id) return;
            this.rows.set(id, row);
          } catch { return; }
        }
      }
      this.render();
      if (this.dialog.open && this.current) {
        if (!this.rows.has(this.current)) this.dialog.close();
        else if (!this.read.hidden) this.readEntry(this.rows.get(this.current));
      }
    }

    render() {
      const rows = Array.from(this.rows.values()).sort((a, b) => a.created - b.created || a.id.localeCompare(b.id));
      this.viewer.setAnnotations(rows);
      this.list.replaceChildren();
      rows.forEach((row, i) => {
        const li = document.createElement('li');
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.annotationId = row.id;
        const number = document.createElement('span');
        number.className = 'note-number';
        number.textContent = String(i + 1);
        const title = document.createElement('span');
        title.className = 'note-title';
        title.textContent = row.title;
        button.append(number, title);
        button.onclick = () => this.open(row.id, button);
        li.append(button);
        this.list.append(li);
      });
      el('annotation-empty').hidden = rows.length > 0;
      el('annotation-count').textContent = String(rows.length);
      el('annotation-storage').textContent = this.persistent && !rows.some(r => r.unsaved) ?
        '标签保存在此浏览器，按模型分开记录。' : '当前浏览器仅在本次打开期间保留这些标签。';
      if (rows.length) el('annotation-storage').append(' 点模型上的标题展开注解，点编号可编辑。');
    }

    show(opener) {
      this.onOpen();
      this.opener = opener || document.activeElement;
      if (!this.dialog.open) this.dialog.showModal();
    }

    create(point) {
      if (!this.key || !usablePoint(point)) return;
      this.current = null;
      this.draft = [...point];
      this.beginForm('新建标签', '', '');
      this.show(el('add-annotation'));
      this.title.focus();
    }

    open(id, opener) {
      const row = this.rows?.get(id);
      if (!row) return;
      this.current = id;
      this.draft = null;
      this.readEntry(row);
      this.show(opener);
      el('annotation-close').focus({preventScroll:true});
    }

    readEntry(row) {
      el('annotation-heading').textContent = '标签注释';
      el('annotation-read-title').textContent = row.title;
      el('annotation-read-note').textContent = row.note;
      this.form.hidden = true;
      this.read.hidden = false;
      this.confirmDelete = false;
      el('annotation-delete').textContent = '删除';
    }

    beginForm(heading, title, note) {
      el('annotation-heading').textContent = heading;
      this.title.value = title;
      this.note.value = note;
      for (const field of [this.title, this.note]) field.setCustomValidity('');
      this.read.hidden = true;
      this.form.hidden = false;
    }

    edit() {
      const row = this.rows.get(this.current);
      if (!row) return;
      this.beginForm('编辑标签', row.title, row.note);
      this.title.focus();
    }

    cancel() {
      const row = this.rows.get(this.current);
      if (!row) { this.dialog.close(); return; }
      this.readEntry(row);
      el('annotation-edit').focus();
    }

    save() {
      for (const field of [this.title, this.note]) {
        if (!field.value.trim()) { field.setCustomValidity(field === this.title ? '请填写标签名称。' : '请填写观察注释。'); field.reportValidity(); return; }
      }
      const previous = this.rows.get(this.current);
      if (!previous && !this.draft) return;
      const row = {id: previous?.id || uid(), point: previous?.point || this.draft, created: previous?.created ?? Date.now(),
        title: this.title.value.trim(), note: this.note.value.trim()};
      if (this.persistent) {
        try { localStorage.setItem(this.prefix + row.id, JSON.stringify(row)); }
        catch { row.unsaved = true; }
      } else row.unsaved = true;
      this.rows.set(row.id, row);
      this.render();
      this.dialog.close();
    }

    remove() {
      const row = this.rows.get(this.current);
      if (!row) return;
      if (!this.confirmDelete) {
        this.confirmDelete = true;
        el('annotation-delete').textContent = '确认删除';
        return;
      }
      if (this.persistent) {
        try { localStorage.removeItem(this.prefix + row.id); }
        catch { el('annotation-delete').textContent = '删除失败，重试'; return; }
      }
      this.rows.delete(row.id);
      this.render();
      this.dialog.close();
    }
  }
  window.SpecimenNotebook = SpecimenNotebook;
  window.specimenNoteIdentity = fileIdentity;
})();
