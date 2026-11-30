/* Offline static specimen imports. The accompanying Three.js r100 bundle supplies
 * WebGLRenderer, OrbitControls, MTLLoader and OBJLoader from the installed anatomy viewer. */
(function (root) {
  'use strict';

  const T = root.THREE;
  const components = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array,
    5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };
  const dimensions = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
  const glbMagic = 0x46546c67;
  const text = bytes => new TextDecoder().decode(bytes);
  const viewOf = bytes => new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const viewAngles = { front: [0, 0], back: [Math.PI, 0], right: [Math.PI / 2, 0],
    left: [-Math.PI / 2, 0], top: [0, Math.PI / 2 - .0001],
    bottom: [0, -Math.PI / 2 + .0001], isometric: [.68, .38],
    specimen: [15 * Math.PI / 180, 4 * Math.PI / 180] };

  function localDependency(uri, files) {
    if (!uri) throw new Error('缺少 glTF 资源路径。');
    if (uri.startsWith('data:')) {
      const split = uri.indexOf(',');
      if (split < 0) throw new Error('模型内嵌数据无效。');
      const encoded = uri.slice(split + 1);
      if (/;base64/i.test(uri.slice(0, split))) {
        const binary = atob(encoded);
        return Uint8Array.from(binary, ch => ch.charCodeAt(0));
      }
      return new TextEncoder().encode(decodeURIComponent(encoded));
    }
    const path = decodeURIComponent(uri).replace(/\\/g, '/').replace(/^\.\//, '');
    const exact = files.find(f => f.webkitRelativePath === path || f.name === path);
    const matches = exact ? [exact] : files.filter(f => f.name === path.split('/').pop());
    if (matches.length !== 1) throw new Error('请一并选择 glTF 的本地资源：' + path);
    return matches[0].arrayBuffer().then(b => new Uint8Array(b));
  }

  function unpackGlb(bytes) {
    const view = viewOf(bytes);
    if (bytes.length < 20 || view.getUint32(4, true) !== 2 ||
        view.getUint32(8, true) !== bytes.length) throw new Error('GLB 2.0 文件头或长度无效。');
    let json, binary;
    for (let at = 12; at < bytes.length;) {
      if (at + 8 > bytes.length) throw new Error('GLB 数据块不完整。');
      const length = view.getUint32(at, true);
      const type = view.getUint32(at + 4, true);
      at += 8;
      if (at + length > bytes.length) throw new Error('GLB 数据块超出文件。');
      const chunk = bytes.subarray(at, at + length);
      if (type === 0x4e4f534a) json = JSON.parse(text(chunk));
      if (type === 0x004e4942) binary = chunk;
      at += length;
    }
    if (!json) throw new Error('GLB 缺少场景描述。');
    return { json, binary };
  }

  function checkedView(bytes, start, length) {
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(length) ||
        start < 0 || length < 0 || start + length > bytes.length) {
      throw new Error('模型引用了无效的数据范围。');
    }
    return bytes.subarray(start, start + length);
  }

  function staticGltfGeometry(json, buffers) {
    const cache = new Map();
    function bufferView(index) {
      const view = json.bufferViews[index];
      return checkedView(buffers[view.buffer], view.byteOffset || 0, view.byteLength);
    }
    function attribute(index) {
      if (cache.has(index)) return cache.get(index);
      const accessor = json.accessors[index], size = dimensions[accessor.type];
      const Type = components[accessor.componentType];
      if (!Type || !size || accessor.bufferView == null || accessor.sparse) {
        throw new Error('此模型需要不受支持的稀疏或特殊顶点格式。');
      }
      const bpe = Type.BYTES_PER_ELEMENT, width = size * bpe;
      const stride = json.bufferViews[accessor.bufferView].byteStride || width;
      const offset = accessor.byteOffset || 0;
      const count = accessor.count;
      if (!Number.isSafeInteger(count) || count <= 0 || stride < width || stride % bpe) {
        throw new Error('顶点布局无效。');
      }
      const source = checkedView(bufferView(accessor.bufferView), offset, (count - 1) * stride + width);
      let packed;
      if (stride === width && source.byteOffset % bpe === 0) {
        packed = new Type(source.buffer, source.byteOffset, size * count);
      } else {
        const copy = new Uint8Array(count * width);
        for (let i = 0; i < count; i++) copy.set(source.subarray(i * stride, i * stride + width), i * width);
        packed = new Type(copy.buffer);
      }
      const result = new T.BufferAttribute(packed, size, !!accessor.normalized);
      cache.set(index, result);
      return result;
    }
    return { attribute, bufferView };
  }

  async function decodeTexture(bytes, mime, quality, flipY = false) {
    const url = URL.createObjectURL(new Blob([bytes], {type: mime || 'application/octet-stream'}));
    try {
      const image = new Image();
      const loaded = new Promise((resolve, reject) => {
        image.onload = resolve;
        image.onerror = () => reject(new Error('无法读取模型中的贴图。'));
      });
      image.src = url;
      await loaded;
      if (image.width > quality.maxTextureSize || image.height > quality.maxTextureSize) {
        throw new Error('此贴图为 ' + image.width + ' × ' + image.height +
          '，当前显卡每边最高支持 ' + quality.maxTextureSize + ' 像素。');
      }
      const texture = new T.Texture(image);
      texture.flipY = flipY;
      texture.anisotropy = quality.anisotropy;
      texture.needsUpdate = true;
      return texture;
    } finally { URL.revokeObjectURL(url); }
  }

  function configureSampler(texture, wrapS, wrapT) {
    const {width, height} = texture.image;
    const pot = T.Math.isPowerOfTwo(width) && T.Math.isPowerOfTwo(height);
    // Three r100 uses WebGL 1. Repeat and mipmaps on an NPOT texture would
    // resample it. Preserve every source texel on the native clamped path.
    texture.wrapS = pot ? wrapS : T.ClampToEdgeWrapping;
    texture.wrapT = pot ? wrapT : T.ClampToEdgeWrapping;
    texture.generateMipmaps = pot;
    texture.minFilter = pot ? T.LinearMipMapLinearFilter : T.LinearFilter;
    texture.magFilter = T.LinearFilter;
  }

  function plainMaterial() {
    return new T.MeshPhongMaterial({ color: 0xd8c2a9, shininess: 8, side: T.DoubleSide });
  }

  async function parseGltf(bytes, files, resources, quality) {
    const isBinary = bytes.length >= 4 && viewOf(bytes).getUint32(0, true) === glbMagic;
    const {json, binary} = isBinary ? unpackGlb(bytes) : { json: JSON.parse(text(bytes)) };
    if (!json.asset || String(json.asset.version).split('.')[0] !== '2') throw new Error('需要 glTF 2.0 静态模型。');
    for (const ext of json.extensionsRequired || []) {
      if (ext !== 'KHR_materials_unlit') throw new Error('此模型需要额外的 glTF 扩展：' + ext);
    }

    const buffers = [];
    for (const [i, buffer] of (json.buffers || []).entries()) {
      const content = i === 0 && !buffer.uri && binary ? binary : await localDependency(buffer.uri, files);
      buffers.push(checkedView(content, 0, buffer.byteLength));
    }
    const {attribute, bufferView} = staticGltfGeometry(json, buffers);
    const textures = new Map(), materials = new Map(), geometries = new Map();
    async function texture(index) {
      if (textures.has(index)) return textures.get(index);
      const entry = json.textures[index], image = json.images[entry.source];
      const content = image.uri ? await localDependency(image.uri, files) : bufferView(image.bufferView);
      const map = resources.add(await decodeTexture(content, image.mimeType, quality));
      const wrapping = { 10497: T.RepeatWrapping, 33071: T.ClampToEdgeWrapping, 33648: T.MirroredRepeatWrapping };
      const sampler = (json.samplers || [])[entry.sampler] || {};
      configureSampler(map, wrapping[sampler.wrapS || 10497], wrapping[sampler.wrapT || 10497]);
      textures.set(index, map);
      return map;
    }
    async function material(index, colored) {
      const key = String(index) + ':' + colored;
      if (materials.has(key)) return materials.get(key);
      const entry = (json.materials || [])[index] || {};
      const pbr = entry.pbrMetallicRoughness || {}, rgba = pbr.baseColorFactor || [1, 1, 1, 1];
      const params = {
        color: new T.Color().fromArray(rgba), opacity: rgba[3],
        transparent: entry.alphaMode === 'BLEND',
        alphaTest: entry.alphaMode === 'MASK' ? (entry.alphaCutoff == null ? .5 : entry.alphaCutoff) : 0,
        side: entry.doubleSided ? T.DoubleSide : T.FrontSide,
        vertexColors: colored ? T.VertexColors : T.NoColors
      };
      if (pbr.baseColorTexture) {
        if (pbr.baseColorTexture.texCoord) throw new Error('当前查看器支持第一套纹理坐标。');
        params.map = await texture(pbr.baseColorTexture.index);
      }
      const unlit = entry.extensions && entry.extensions.KHR_materials_unlit;
      const result = resources.add(unlit ? new T.MeshBasicMaterial(params) :
        new T.MeshPhongMaterial(Object.assign({ shininess: 6, specular: 0x121212 }, params)));
      materials.set(key, result);
      return result;
    }

    async function primitive(p, name) {
      if (p.mode != null && p.mode !== 4) throw new Error('请导入由三角面构成的 glTF 标本。');
      const attrs = p.attributes;
      if (attrs.POSITION == null) throw new Error('模型缺少顶点坐标。');
      let geometry = geometries.get(p);
      if (!geometry) {
        geometry = resources.add(new T.BufferGeometry());
        geometry.addAttribute('position', attribute(attrs.POSITION));
        if (p.indices != null) geometry.setIndex(attribute(p.indices));
        if (attrs.TEXCOORD_0 != null) geometry.addAttribute('uv', attribute(attrs.TEXCOORD_0));
        if (attrs.NORMAL != null) geometry.addAttribute('normal', attribute(attrs.NORMAL));
        else geometry.computeVertexNormals();
        if (attrs.COLOR_0 != null) geometry.addAttribute('color', attribute(attrs.COLOR_0));
        geometries.set(p, geometry);
      }
      const result = new T.Mesh(geometry, await material(p.material, attrs.COLOR_0 != null));
      result.name = name || '';
      return result;
    }
    const group = new T.Group(), visited = new Set();
    async function visit(index, parent) {
      if (visited.has(index)) throw new Error('glTF 节点树包含重复节点。');
      visited.add(index);
      const node = json.nodes[index], object = new T.Group();
      if (node.matrix) {
        object.matrix.fromArray(node.matrix);
        object.matrixAutoUpdate = false;
      } else {
        if (node.translation) object.position.fromArray(node.translation);
        if (node.rotation) object.quaternion.fromArray(node.rotation);
        if (node.scale) object.scale.fromArray(node.scale);
      }
      object.name = node.name || '';
      parent.add(object);
      if (node.mesh != null) {
        const mesh = json.meshes[node.mesh];
        for (const p of mesh.primitives) object.add(await primitive(p, node.name || mesh.name));
      }
      for (const child of node.children || []) await visit(child, object);
    }
    const scene = (json.scenes || [])[json.scene || 0];
    if (scene) {
      for (const rootIndex of scene.nodes || []) await visit(rootIndex, group);
    } else {
      const children = new Set((json.nodes || []).flatMap(node => node.children || []));
      for (let i = 0; i < (json.nodes || []).length; i++) if (!children.has(i)) await visit(i, group);
    }
    return group;
  }

  function parseStl(bytes, resources) {
    let positions = [];
    const dv = viewOf(bytes), count = bytes.length >= 84 ? dv.getUint32(80, true) : 0;
    if (count && (84 + count * 50 === bytes.length || (84 + count * 50 < bytes.length &&
        !/^\s*solid/i.test(text(bytes.subarray(0, 80)))))) {
      positions = new Float32Array(count * 9);
      for (let i = 0; i < count; i++) {
        for (let j = 0; j < 9; j++) positions[i * 9 + j] = dv.getFloat32(84 + i * 50 + 12 + j * 4, true);
      }
    } else {
      const line = /^\s*vertex\s+([^\s]+)\s+([^\s]+)\s+([^\s]+)/gim;
      for (const m of text(bytes).matchAll(line)) positions.push(+m[1], +m[2], +m[3]);
    }
    if (!positions.length || positions.length % 9) throw new Error('STL 三角面数据不完整。');
    const geometry = resources.add(new T.BufferGeometry());
    geometry.addAttribute('position', new T.Float32BufferAttribute(positions, 3));
    geometry.computeVertexNormals();
    return new T.Mesh(geometry, resources.add(plainMaterial()));
  }

  async function parseObj(bytes, files, resources, quality) {
    const group = new T.OBJLoader().parse(text(bytes));
    const libraries = [];
    for (const name of group.materialLibraries || []) {
      const base = name.replace(/\\/g, '/').split('/').pop();
      const file = files.find(f => f.name === name || f.name === base);
      if (file) libraries.push(new T.MTLLoader().parse(await file.text(), ''));
    }
    const materials = new Set();
    group.traverse(node => {
      if (node.geometry) resources.add(node.geometry);
      if (node.material) {
        for (const mat of [].concat(node.material)) {
          resources.add(mat);
          if (node.isMesh) {
            materials.add(mat);
            mat.side = T.DoubleSide;
            if (!mat.vertexColors) mat.color.setHex(0xd8c2a9);
          }
        }
      }
    });
    for (const mat of materials) {
      const library = libraries.find(lib => Object.hasOwn(lib.materialsInfo, mat.name));
      if (!library) continue;
      const entry = library.materialsInfo[mat.name];
      if (entry.kd) mat.color.fromArray(entry.kd);
      if (!entry.map_kd) continue;
      const params = library.getTextureParams(entry.map_kd, mat);
      const uri = params.url.replace(/^"(.*)"$/, '$1');
      const image = await localDependency(uri, files);
      mat.map = resources.add(await decodeTexture(image, undefined, quality, true));
      mat.map.offset.copy(params.offset);
      mat.map.repeat.copy(params.scale);
      configureSampler(mat.map, T.RepeatWrapping, T.RepeatWrapping);
      if (!entry.kd) mat.color.setHex(0xffffff);
      mat.needsUpdate = true;
    }
    return group;
  }

  class ModelResources {
    constructor() { this.items = new Set(); }
    add(resource) { this.items.add(resource); return resource; }
    dispose() { this.items.forEach(item => item.dispose()); this.items.clear(); }
  }

  function modelInfo(object, filename) {
    const info = { name: filename, vertices: 0, triangles: 0, meshes: 0, textured: false };
    object.traverse(node => {
      if (!node.isMesh) return;
      const {index, attributes} = node.geometry;
      const position = attributes.position;
      if (!position || position.itemSize !== 3) throw new Error('标本缺少有效的三维顶点。');
      const count = index ? index.count : position.count;
      if (!count || count % 3) throw new Error('标本三角面索引不完整。');
      if (index) for (let i = 0; i < index.count; i++) {
        if (index.array[i] >= position.count) throw new Error('三角面索引超出顶点数量。');
      }
      info.meshes++;
      info.vertices += position.count;
      info.triangles += count / 3;
      info.textured ||= [].concat(node.material).some(mat => !!mat.map);
    });
    if (!info.triangles) throw new Error('文件中没有可显示的三角面。');
    return info;
  }

  class SpecimenViewer {
    constructor(canvas, options = {}) {
      this.canvas = canvas;
      this.renderer = new T.WebGLRenderer({canvas, alpha: true, antialias: true,
        preserveDrawingBuffer: !!options.preserveDrawingBuffer});
      this.renderer.setClearColor(0x000000, 0);
      this.quality = {maxTextureSize: this.renderer.capabilities.maxTextureSize,
        anisotropy: Math.max(1, this.renderer.capabilities.getMaxAnisotropy())};
      const gl = this.renderer.getContext();
      this.rasterLimit = gl.getParameter(gl.MAX_RENDERBUFFER_SIZE);
      this.scene = new T.Scene();
      this.camera = new T.PerspectiveCamera(35, 1, .01, 1000);
      this.camera.position.z = 4;
      this.controls = new T.OrbitControls(this.camera, canvas);
      this.controls.enableKeys = false;
      this.controls.screenSpacePanning = true;
      this.controls.autoRotateSpeed = .75;
      this.controls.rotateSpeed = .75;
      this.scene.add(new T.HemisphereLight(0xfff9ef, 0xb3a9ae, .93));
      const key = new T.DirectionalLight(0xfff6e8, .62);
      key.position.set(-3, 5, 6);
      const fill = new T.DirectionalLight(0xc6d8ed, .34);
      fill.position.set(4, 2, -3);
      this.scene.add(key, fill);
      this.center = new T.Vector3();
      this.radius = 1;
      this.wireframe = false;
      this.version = 0;
      this.onChange = () => this.invalidate();
      this.controls.addEventListener('change', this.onChange);
      this.onResize = () => this.resize();
      this.resizeObserver = new ResizeObserver(this.onResize);
      this.resizeObserver.observe(canvas);
      this.resize();
    }

    resize() {
      const w = Math.max(1, this.canvas.clientWidth), h = Math.max(1, this.canvas.clientHeight);
      const ratio = Math.min(root.devicePixelRatio || 1, this.rasterLimit / Math.max(w, h));
      this.renderer.setPixelRatio(ratio);
      this.renderer.setSize(w, h, false);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.invalidate();
    }

    invalidate() {
      if (this.frame || this.disposed) return;
      this.frame = requestAnimationFrame(() => {
        this.frame = 0;
        if (this.controls.autoRotate) this.controls.update();
        this.renderer.render(this.scene, this.camera);
        if (this.controls.autoRotate) this.invalidate();
      });
    }

    async loadBytes(raw, filename = 'model.glb', companionFiles = []) {
      const ticket = ++this.version;
      const bytes = ArrayBuffer.isView(raw) ?
        new Uint8Array(raw.buffer, raw.byteOffset, raw.byteLength) : new Uint8Array(raw);
      const ext = filename.split('.').pop().toLowerCase();
      const resources = new ModelResources();
      let object, info, bounds, radius;
      try {
        if (ext === 'obj') object = await parseObj(bytes, Array.from(companionFiles), resources, this.quality);
        else if (ext === 'stl') object = parseStl(bytes, resources);
        else if (ext === 'gltf' || ext === 'glb') object = await parseGltf(bytes, Array.from(companionFiles), resources, this.quality);
        else throw new Error('请选择 GLB、glTF、OBJ 或 STL 文件。');
        if (this.disposed || ticket !== this.version) throw new DOMException('模型载入已取消。', 'AbortError');
        info = modelInfo(object, filename);
        bounds = new T.Box3().setFromObject(object);
        radius = bounds.getSize(new T.Vector3()).length() / 2;
        if (!Number.isFinite(radius) || radius <= 0) throw new Error('模型坐标或尺寸无效。');
      } catch (e) {
        resources.dispose();
        throw e;
      }
      if (this.model) this.scene.remove(this.model);
      if (this.resources) this.resources.dispose();
      this.resources = resources;
      this.model = object;
      this.scene.add(object);
      bounds.getCenter(this.center);
      this.radius = radius;
      this.controls.minDistance = radius * .07;
      this.controls.maxDistance = radius * 40;
      this.camera.near = radius * .002;
      this.camera.far = radius * 100;
      this.camera.updateProjectionMatrix();
      this.setWireframe(this.wireframe);
      this.reset();
      this.canvas.dispatchEvent(new CustomEvent('specimen-loaded', {detail: info}));
      return info;
    }

    reset() {
      const v = this.camera.fov * Math.PI / 360;
      const half = Math.atan(Math.tan(v) * Math.min(1, this.camera.aspect));
      this.controls.target.copy(this.center);
      this.camera.position.copy(this.center);
      this.camera.position.z += this.radius * 1.025 / Math.sin(half);
      this.controls.update();
      this.invalidate();
    }

    setView(view) {
      const angles = viewAngles[view];
      if (!angles) return;
      const [yaw, elevation] = angles;
      const d = this.camera.position.distanceTo(this.controls.target);
      this.camera.position.set(Math.sin(yaw) * Math.cos(elevation), Math.sin(elevation),
        Math.cos(yaw) * Math.cos(elevation)).multiplyScalar(d).add(this.controls.target);
      this.controls.update();
      this.invalidate();
    }

    setWireframe(enabled) {
      this.wireframe = !!enabled;
      if (this.model) this.model.traverse(node => {
        if (node.isMesh) for (const mat of [].concat(node.material)) mat.wireframe = this.wireframe;
      });
      this.invalidate();
    }

    setAutoRotate(enabled) {
      this.controls.autoRotate = !!enabled;
      this.invalidate();
    }

    zoom(factor) {
      if (!Number.isFinite(factor) || factor <= 0) return;
      const offset = this.camera.position.clone().sub(this.controls.target);
      const distance = T.Math.clamp(offset.length() / factor,
        this.controls.minDistance, this.controls.maxDistance);
      this.camera.position.copy(this.controls.target).add(offset.setLength(distance));
      this.controls.update();
      this.invalidate();
    }

    dispose() {
      this.disposed = true;
      this.version++;
      cancelAnimationFrame(this.frame);
      this.resizeObserver.disconnect();
      this.controls.removeEventListener('change', this.onChange);
      this.controls.dispose();
      if (this.resources) this.resources.dispose();
      this.renderer.dispose();
    }
  }

  root.SpecimenViewer = SpecimenViewer;
})(window);
