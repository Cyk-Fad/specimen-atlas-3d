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
      let surface = image;
      const scale = quality.maxTextureSize / Math.max(image.width, image.height);
      if (scale < 1) {
        surface = document.createElement('canvas');
        surface.width = Math.max(1, Math.floor(image.width * scale));
        surface.height = Math.max(1, Math.floor(image.height * scale));
        const painter = surface.getContext('2d');
        painter.imageSmoothingQuality = 'high';
        painter.drawImage(image, 0, 0, surface.width, surface.height);
      }
      const texture = new T.Texture(surface);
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

  const toolModes = new Set(['orbit', 'focus', 'mark', 'distance', 'angle', 'annotate']);
  const axisIndex = {x: 0, y: 1, z: 2};

  function removeGraphics(group) {
    for (const child of group.children.slice()) {
      group.remove(child);
      child.traverse(node => {
        // Three.js shares the billboard geometry between all sprite instances.
        if (node.geometry && !node.isSprite) node.geometry.dispose();
        if (node.material) {
          if (node.material.map) node.material.map.dispose();
          node.material.dispose();
        }
      });
    }
  }

  function makeLabel(point, label, color) {
    const bitmap = document.createElement('canvas');
    bitmap.width = bitmap.height = 96;
    const ctx = bitmap.getContext('2d');
    ctx.beginPath();
    ctx.arc(48, 48, 40, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#f5faf7';
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold ' + (label.length > 2 ? 31 : 43) + 'px Arial, sans-serif';
    ctx.fillText(label, 48, 50, 66);
    const map = new T.CanvasTexture(bitmap);
    map.generateMipmaps = false;
    map.minFilter = T.LinearFilter;
    const marker = new T.Sprite(new T.SpriteMaterial({map, transparent: true, depthWrite: false}));
    marker.position.copy(point);
    marker.userData.anchor = point.clone();
    marker.renderOrder = 4;
    return marker;
  }

  function pathLine(points, color) {
    const geometry = new T.BufferGeometry().setFromPoints(points);
    const material = new T.LineBasicMaterial({color, transparent: true, opacity: .92,
      depthTest: false, depthWrite: false});
    const line = new T.Line(geometry, material);
    line.renderOrder = 3;
    return line;
  }

  // Only mesh/plane intersections are drawn. No surface is invented inside
  // the specimen. Cache world coordinates while the active model is static.
  function sectionMeshes(model) {
    model.updateMatrixWorld(true);
    const result = [], vertex = new T.Vector3();
    model.traverse(node => {
      if (!node.isMesh) return;
      const pos = node.geometry.attributes.position;
      const world = new Float64Array(pos.count * 3);
      for (let i = 0; i < pos.count; i++) {
        vertex.fromBufferAttribute(pos, i).applyMatrix4(node.matrixWorld).toArray(world, i * 3);
      }
      result.push({world, index: node.geometry.index && node.geometry.index.array});
    });
    return result;
  }

  // These models are static. Bounding local batches of nearby triangles once keeps
  // pin visibility inexpensive as the student orbits a high-resolution surface.
  function annotationBlocks(meshes) {
    const blocks = [], vertex = new T.Vector3();
    for (const {world, index} of meshes) {
      const size = index ? index.length : world.length / 3;
      for (let start = 0; start < size; start += 192) {
        const end = Math.min(start + 192, size), box = new T.Box3();
        for (let i = start; i < end; i++) box.expandByPoint(vertex.fromArray(world, (index ? index[i] : i) * 3));
        blocks.push({box, world, index, start, end});
      }
    }
    return blocks;
  }

  function sectionContour(meshes, axis, level) {
    const segments = [];
    for (const {world, index} of meshes) {
      const size = index ? index.length : world.length / 3;
      for (let i = 0; i < size; i += 3) {
        const a = index ? index[i] * 3 : i * 3;
        const b = index ? index[i + 1] * 3 : a + 3;
        const c = index ? index[i + 2] * 3 : a + 6;
        const da = world[a + axis] - level, db = world[b + axis] - level, dc = world[c + axis] - level;
        if ((da >= 0 && db >= 0 && dc >= 0) || (da < 0 && db < 0 && dc < 0)) continue;
        const start = segments.length;
        const edge = (p, q, dp, dq) => {
          if ((dp < 0) === (dq < 0)) return;
          const u = dp / (dp - dq);
          for (let k = 0; k < 3; k++) segments.push(world[p + k] + u * (world[q + k] - world[p + k]));
        };
        edge(a, b, da, db);
        edge(b, c, db, dc);
        edge(c, a, dc, da);
        if (segments.length !== start + 6 ||
            (segments[start] === segments[start + 3] && segments[start + 1] === segments[start + 4] &&
             segments[start + 2] === segments[start + 5])) segments.length = start;
      }
    }
    return new Float32Array(segments);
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
      this.ambient = new T.HemisphereLight(0xfff9ef, 0xb3a9ae, .93);
      this.scene.add(this.ambient);
      const key = new T.DirectionalLight(0xfff6e8, .62);
      key.position.set(-3, 5, 6);
      const fill = new T.DirectionalLight(0xc6d8ed, .34);
      fill.position.set(4, 2, -3);
      this.scene.add(key, fill);
      this.keyLight = key;
      this.fillLight = fill;
      this.rakingLight = new T.DirectionalLight(0xfff4e7, 0);
      this.rakingLight.position.set(-1, .18, .18);
      this.camera.add(this.rakingLight, this.rakingLight.target);
      this.scene.add(this.camera);
      this.center = new T.Vector3();
      this.radius = 1;
      this.wireframe = false;
      this.tool = 'orbit';
      this.section = {enabled: false, axis: 'x', fraction: .5, thickness: 0};
      this.sectionPlanes = [];
      this.sideLight = 0;
      this.observations = [];
      this.measurements = [];
      this.pendingPoints = [];
      this.annotations = [];
      this.annotationNodes = new Map();
      this.annotationProjectionDirty = true;
      this.raycaster = new T.Raycaster();
      this.cutPlane = new T.Plane();
      this.sectionPlanes = [];
      this.originalSides = new Map();
      this.lightVariants = new Map();
      this.variantSource = new Map();
      this.observationLayer = new T.Group();
      this.measureLayer = new T.Group();
      this.draftLayer = new T.Group();
      this.cutLayer = new T.Group();
      this.scene.add(this.observationLayer, this.measureLayer, this.draftLayer, this.cutLayer);
      this.bindPicking();
      this.version = 0;
      this.onChange = () => { this.annotationProjectionDirty = true; this.invalidate(); };
      this.controls.addEventListener('change', this.onChange);
      this.onResize = () => { this.annotationProjectionDirty = true; this.resize(); };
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
      this.annotationProjectionDirty = true;
      this.invalidate();
    }

    invalidate() {
      if (this.frame || this.disposed) return;
      this.frame = requestAnimationFrame(() => {
        this.frame = 0;
        if (this.controls.autoRotate) this.controls.update();
        this.updateOverlays();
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
      this.model = null;
      this.resetTools();
      this.clearAnnotations();
      this.resources = resources;
      this.model = object;
      this.scene.add(object);
      this.bounds = bounds;
      bounds.getCenter(this.center);
      this.radius = radius;
      this.controls.minDistance = radius * .07;
      this.controls.maxDistance = radius * 40;
      this.camera.near = radius * .002;
      this.camera.far = radius * 100;
      this.camera.updateProjectionMatrix();
      this.setWireframe(this.wireframe);
      this.reset();
      this.emitTools();
      this.canvas.dispatchEvent(new CustomEvent('specimen-loaded', {detail: info}));
      return info;
    }

    reset() {
      this.focused = false;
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
      if (this.focused) this.reset();
      const [yaw, elevation] = angles;
      const d = this.camera.position.distanceTo(this.controls.target);
      this.camera.position.set(Math.sin(yaw) * Math.cos(elevation), Math.sin(elevation),
        Math.cos(yaw) * Math.cos(elevation)).multiplyScalar(d).add(this.controls.target);
      this.controls.update();
      this.invalidate();
    }

    bindPicking() {
      const active = new Set();
      let candidate = null;
      const down = e => {
        active.add(e.pointerId);
        candidate = active.size === 1 && e.button === 0 && !e.shiftKey && !e.ctrlKey && !e.metaKey ?
          {id: e.pointerId, x: e.clientX, y: e.clientY} : null;
      };
      const move = e => {
        if (candidate?.id === e.pointerId &&
            Math.hypot(e.clientX - candidate.x, e.clientY - candidate.y) > 5) candidate = null;
      };
      const up = e => {
        move(e);
        const clicked = candidate?.id === e.pointerId;
        active.delete(e.pointerId);
        candidate = null;
        if (clicked) this.pickAt(e.clientX, e.clientY);
      };
      const cancel = e => { active.delete(e.pointerId); candidate = null; };
      const blur = () => { active.clear(); candidate = null; };
      this.canvas.addEventListener('pointerdown', down);
      root.addEventListener('pointermove', move);
      root.addEventListener('pointerup', up);
      root.addEventListener('pointercancel', cancel);
      root.addEventListener('blur', blur);
      this.unbindPicking = () => {
        this.canvas.removeEventListener('pointerdown', down);
        root.removeEventListener('pointermove', move);
        root.removeEventListener('pointerup', up);
        root.removeEventListener('pointercancel', cancel);
        root.removeEventListener('blur', blur);
      };
    }

    getToolState() {
      return {tool: this.tool, pending: this.pendingPoints.length,
        observations: this.observations.map(({id, point}) => ({id, point: point.toArray()})),
        measurements: this.measurements.map(({id, type, value, points}) =>
          ({id, type, value, points: points.map(p => p.toArray())})),
        section: {...this.section}, sideLight: this.sideLight};
    }

    emitTools() {
      this.canvas.dispatchEvent(new CustomEvent('specimen-tools', {detail: this.getToolState()}));
      this.invalidate();
    }

    resetTools() {
      this.tool = 'orbit';
      this.observations.length = this.measurements.length = this.pendingPoints.length = 0;
      this.clearAnnotations();
      for (const layer of [this.observationLayer, this.measureLayer, this.draftLayer, this.cutLayer]) removeGraphics(layer);
      this.section = {enabled: false, axis: 'x', fraction: .5, thickness: 0};
      this.sectionPlanes = [];
      this.annotationProjectionDirty = true;
      this.renderer.localClippingEnabled = false;
      this.cutDirty = false;
      this.sectionMeshCache = null;
      this.pinBlockCache = null;
      this.originalSides.clear();
      this.lightVariants.clear();
      this.variantSource.clear();
      this.sideLight = 0;
      this.updateLighting();
    }

    setTool(tool) {
      if (!toolModes.has(tool) || tool === this.tool) return;
      this.tool = tool;
      this.pendingPoints.length = 0;
      removeGraphics(this.draftLayer);
      this.emitTools();
    }

    clearObservations() {
      this.observations.length = 0;
      removeGraphics(this.observationLayer);
      this.emitTools();
    }

    clearMeasurements() {
      this.measurements.length = this.pendingPoints.length = 0;
      removeGraphics(this.draftLayer);
      removeGraphics(this.measureLayer);
      this.emitTools();
    }

    pickAt(clientX, clientY) {
      const tool = this.tool;
      if (!this.model || !this.controls.enabled) return {status: 'inactive', tool};
      const rect = this.canvas.getBoundingClientRect();
      let point = null;
      if (clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom) {
        this.camera.updateMatrixWorld(true);
        const xy = new T.Vector2((clientX - rect.left) / rect.width * 2 - 1, 1 - (clientY - rect.top) / rect.height * 2);
        this.raycaster.setFromCamera(xy, this.camera);
        const hit = this.raycaster.intersectObject(this.model, true).find(h =>
          h.object.isMesh && this.sectionAllows(h.point));
        point = hit && hit.point;
      }
      if (tool === 'orbit') {
        if (point) this.canvas.dispatchEvent(new CustomEvent('specimen-surface-tap'));
        return {status: point ? 'hit' : 'miss', tool};
      }
      let status = 'miss';
      if (point) {
        status = 'hit';
        if (tool === 'focus') {
          const direction = this.camera.position.clone().sub(this.controls.target);
          const distance = Math.max(this.controls.minDistance, Math.min(direction.length() * .55, this.radius * 1.4));
          this.controls.target.copy(point);
          this.camera.position.copy(point).add(direction.setLength(distance));
          this.focused = true;
          this.controls.update();
        } else if (tool === 'mark') {
          const id = this.observations.length + 1;
          this.observations.push({id, point});
          this.observationLayer.add(makeLabel(point, '临' + id, '#a84a0a'));
        } else if (tool === 'annotate') {
          const local = this.model.worldToLocal(point.clone());
          const result = {tool, status: 'hit', point: local.toArray()};
          this.canvas.dispatchEvent(new CustomEvent('specimen-pick', {detail: result}));
          return result;
        } else {
          status = this.addMeasurementPoint(point) ? 'hit' : 'duplicate';
        }
        this.emitTools();
      }
      const result = {status, tool};
      if (point) result.point = point.toArray();
      this.canvas.dispatchEvent(new CustomEvent('specimen-pick', {detail: result}));
      return result;
    }

    addMeasurementPoint(point) {
      const points = this.pendingPoints;
      if (points.some(p => p.distanceTo(point) <= this.radius * 1e-7)) return false;
      points.push(point);
      const id = this.measurements.length + 1;
      this.draftLayer.add(makeLabel(point, id + 'ABC'[points.length - 1], '#396388'));
      if (points.length > 1) {
        const line = pathLine(points.slice(-2), 0x9ed8fc);
        line.material.clippingPlanes = this.section.enabled ? this.sectionPlanes : null;
        this.draftLayer.add(line);
      }
      const angle = this.tool === 'angle';
      if (points.length === (angle ? 3 : 2)) {
        const [a, b, c] = points;
        const value = angle ? a.clone().sub(b).angleTo(c.clone().sub(b)) * 180 / Math.PI :
          100 * a.distanceTo(b) / (2 * this.radius);
        this.measurements.push({id, type: this.tool, value, points: points.slice()});
        for (const child of this.draftLayer.children.slice()) this.measureLayer.add(child);
        points.length = 0;
      }
      return true;
    }

    sectionAllows(point) {
      return !this.section.enabled || this.sectionPlanes.every(plane => plane.distanceToPoint(point) >= -1e-6);
    }

    setSection(enabled, axis = 'x', fraction = .5, thickness = 0) {
      if (!Object.hasOwn(axisIndex, axis) || !Number.isFinite(fraction) || !Number.isFinite(thickness)) return;
      this.section = {enabled: !!enabled, axis, fraction: T.Math.clamp(fraction, 0, 1), thickness: T.Math.clamp(thickness, 0, 1)};
      this.annotationProjectionDirty = true;
      if (!this.model) { this.sectionPlanes = []; this.emitTools(); return; }
      const level = T.Math.lerp(this.bounds.min[axis], this.bounds.max[axis], this.section.fraction);
      this.cutPlane.normal.set(0, 0, 0)[axis] = -1;
      this.cutPlane.constant = level;
      const span = this.bounds.max[axis] - this.bounds.min[axis];
      const half = span * this.section.thickness * .5;
      if (this.section.enabled && this.section.thickness > 1e-4) {
        const lower = Math.max(this.bounds.min[axis], level - half);
        const upper = Math.min(this.bounds.max[axis], level + half);
        const lowerNormal = new T.Vector3();
        const upperNormal = new T.Vector3();
        lowerNormal[axis] = 1;
        upperNormal[axis] = -1;
        this.sectionPlanes = [new T.Plane(lowerNormal, -lower), new T.Plane(upperNormal, upper)];
      } else {
        this.sectionPlanes = this.section.enabled ? [this.cutPlane] : [];
      }
      this.renderer.localClippingEnabled = this.section.enabled;
      const planes = this.section.enabled ? this.sectionPlanes : null;
      this.model.traverse(node => {
        if (!node.isMesh) return;
        for (const mat of [].concat(node.material)) {
          if (!this.originalSides.has(mat)) this.originalSides.set(mat, mat.side);
          mat.side = this.section.enabled ? T.DoubleSide : this.originalSides.get(mat);
          mat.clippingPlanes = planes;
          mat.needsUpdate = true;
        }
      });
      for (const layer of [this.draftLayer, this.measureLayer]) {
        layer.traverse(node => {
          if (node.isLine) { node.material.clippingPlanes = planes; node.material.needsUpdate = true; }
        });
      }
      this.cutDirty = true;
      this.emitTools();
    }

    setSideLight(strength) {
      if (!Number.isFinite(strength)) return;
      this.sideLight = T.Math.clamp(strength, 0, 1);
      this.updateLighting();
      this.emitTools();
    }

    updateLighting() {
      const strength = this.sideLight;
      this.ambient.intensity = .93 - .48 * strength;
      this.keyLight.intensity = .62 - .42 * strength;
      this.fillLight.intensity = .34 - .22 * strength;
      this.rakingLight.intensity = 1.12 * strength;
      if (!this.model) return;
      // Unlit glTFs keep their source appearance at zero, while inspection
      // light can temporarily reveal the normals encoded in their geometry.
      const adapt = mat => {
        if (!strength) {
          const original = this.variantSource.get(mat);
          if (!original) return mat;
          original.wireframe = mat.wireframe;
          original.side = mat.side;
          original.clippingPlanes = mat.clippingPlanes;
          return original;
        }
        if (!mat.isMeshBasicMaterial) return mat;
        let variant = this.lightVariants.get(mat);
        if (!variant) {
          variant = this.resources.add(new T.MeshPhongMaterial({color: mat.color.clone(), map: mat.map,
            vertexColors: mat.vertexColors, transparent: mat.transparent, opacity: mat.opacity,
            alphaTest: mat.alphaTest, shininess: 5, specular: 0x111111}));
          this.lightVariants.set(mat, variant);
          this.variantSource.set(variant, mat);
        }
        if (!this.originalSides.has(variant)) this.originalSides.set(variant, this.originalSides.get(mat) ?? mat.side);
        variant.wireframe = mat.wireframe;
        variant.side = mat.side;
        variant.clippingPlanes = mat.clippingPlanes;
        return variant;
      };
      this.model.traverse(node => {
        if (node.isMesh) node.material = Array.isArray(node.material) ? node.material.map(adapt) : adapt(node.material);
      });
    }

    updateOverlays() {
      this.updateAnnotationPins();
      if (this.cutDirty) {
        this.cutDirty = false;
        removeGraphics(this.cutLayer);
        if (this.section.enabled) {
          this.sectionMeshCache ||= sectionMeshes(this.model);
          const vertices = sectionContour(this.sectionMeshCache, axisIndex[this.section.axis], this.cutPlane.constant);
          if (vertices.length) {
            const geometry = new T.BufferGeometry();
            geometry.addAttribute('position', new T.BufferAttribute(vertices, 3));
            const material = new T.LineBasicMaterial({color: 0x89dfcc, transparent: true, opacity: .94, depthWrite: false});
            this.cutLayer.add(new T.LineSegments(geometry, material));
          }
        }
      }
      if (!this.observations.length && !this.measurements.length && !this.pendingPoints.length) return;
      const forward = this.camera.getWorldDirection(new T.Vector3());
      const delta = new T.Vector3();
      const scale = 2 * Math.tan(this.camera.fov * Math.PI / 360) / Math.max(this.canvas.clientHeight, 1);
      for (const layer of [this.observationLayer, this.measureLayer, this.draftLayer]) {
        for (const marker of layer.children) {
          const anchor = marker.userData.anchor;
          if (!anchor) continue;
          const depth = delta.copy(anchor).sub(this.camera.position).dot(forward);
          marker.visible = depth > 0 && this.sectionAllows(anchor);
          const unit = depth * scale;
          marker.scale.setScalar(unit * 24);
          marker.position.copy(anchor).addScaledVector(forward, -unit * .85);
        }
      }
    }

    annotationLayerElement() {
      return root.document && root.document.getElementById('annotation-layer');
    }

    clearAnnotations() {
      this.annotations.length = 0;
      this.annotationNodes.forEach(node => node.remove());
      this.annotationNodes.clear();
      this.annotationProjectionDirty = true;
    }

    emitAnnotationOpen(id) {
      this.canvas.dispatchEvent(new CustomEvent('specimen-annotation-open', {detail: {id}}));
    }

    makeAnnotationCallout(id) {
      const anchor = document.createElement('div');
      anchor.className = 'annotation-anchor';
      // All markup is fixed. Student-entered titles and notes are assigned as text.
      anchor.innerHTML = `<button type="button" class="annotation-pin"></button>
        <span class="annotation-line" aria-hidden="true"></span>
        <div class="annotation-card">
          <button type="button" class="annotation-caption" aria-expanded="false"><span></span></button>
          <div class="annotation-detail">
            <p class="annotation-preview" aria-hidden="true"></p>
            <p class="annotation-body" hidden></p>
            <div class="annotation-sizing" hidden>
              <button type="button" class="annotation-size-down" aria-label="缩小注释字号">小</button>
              <button type="button" class="annotation-size-up" aria-label="放大注释字号">大</button>
            </div>
          </div>
        </div>`;
      const pin = anchor.querySelector('.annotation-pin');
      const caption = anchor.querySelector('.annotation-caption');
      const body = anchor.querySelector('.annotation-body');
      const preview = anchor.querySelector('.annotation-preview');
      const sizing = anchor.querySelector('.annotation-sizing');
      const smaller = anchor.querySelector('.annotation-size-down');
      const larger = anchor.querySelector('.annotation-size-up');
      let size = 14, press = null, moved = false;
      pin.dataset.annotationId = id;
      pin.addEventListener('pointerdown', event => {
        moved = !event.isPrimary || event.button !== 0;
        press = moved ? null : [event.clientX,event.clientY];
      });
      pin.addEventListener('pointermove', event => {
        if (press && Math.hypot(event.clientX-press[0],event.clientY-press[1]) > 5) moved = true;
      });
      pin.addEventListener('pointercancel', () => { moved = true; press = null; });
      pin.onclick = event => { if (!event.detail || !moved) this.emitAnnotationOpen(id); };
      caption.onclick = () => {
        const expanded = anchor.classList.toggle('expanded');
        caption.setAttribute('aria-expanded', String(expanded));
        body.hidden = sizing.hidden = !expanded;
        preview.hidden = expanded;
      };
      function resize(change) {
        size = Math.max(12, Math.min(22, size + change));
        anchor.style.setProperty('--note-size', size + 'px');
        smaller.disabled = size === 12;
        larger.disabled = size === 22;
      }
      smaller.onclick = () => resize(-2);
      larger.onclick = () => resize(2);
      return anchor;
    }

    setAnnotations(items) {
      if (!Array.isArray(items)) return;
      const layer = this.annotationLayerElement();
      this.annotations = items.map((item, index) => ({
        id: item && item.id != null ? String(item.id) : String(index + 1),
        title: item && item.title != null ? String(item.title) : '',
        note: item && item.note != null ? String(item.note) : '',
        point: item && Array.isArray(item.point) && item.point.length >= 3 ?
          [Number(item.point[0]), Number(item.point[1]), Number(item.point[2])] : null,
        index
      })).filter(item => item.point && item.point.every(Number.isFinite));
      if (!layer) { this.annotationNodes.forEach(node => node.remove()); this.annotationNodes.clear(); return; }
      const wanted = new Map();
      this.annotations.forEach((annotation, index) => {
        const node = this.annotationNodes.get(annotation.id) || this.makeAnnotationCallout(annotation.id);
        const pin = node.querySelector('.annotation-pin');
        pin.textContent = String(index + 1);
        pin.setAttribute('aria-label', '打开标注 ' + (index + 1) + '：' + annotation.title);
        node.querySelector('.annotation-caption span').textContent = annotation.title;
        node.querySelector('.annotation-preview').textContent = annotation.note;
        node.querySelector('.annotation-body').textContent = annotation.note;
        node.hidden = true;
        if (!node.parentNode) layer.appendChild(node);
        wanted.set(annotation.id, node);
      });
      this.annotationNodes.forEach((node, id) => { if (!wanted.has(id)) node.remove(); });
      this.annotationNodes = wanted;
      this.annotationProjectionDirty = true;
      this.invalidate();
    }

    updateAnnotationPins() {
      if (!this.annotationProjectionDirty) return;
      this.annotationProjectionDirty = false;
      if (!this.model || !this.annotations.length) return;
      const layer = this.annotationLayerElement();
      if (!layer) return;
      const rect = layer.getBoundingClientRect();
      const canvasRect = this.canvas.getBoundingClientRect();
      const origin = this.camera.position.clone();
      const world = new T.Vector3();
      const projected = new T.Vector3();
      const ray = new T.Ray(origin, new T.Vector3());
      const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), hit = new T.Vector3();
      const tolerance = this.radius * 1e-4;
      this.camera.updateMatrixWorld(true);
      this.model.updateMatrixWorld(true);
      this.sectionMeshCache ||= sectionMeshes(this.model);
      this.pinBlockCache ||= annotationBlocks(this.sectionMeshCache);
      this.annotations.forEach(annotation => {
        const node = this.annotationNodes.get(annotation.id);
        if (!node) return;
        world.set(annotation.point[0], annotation.point[1], annotation.point[2]).applyMatrix4(this.model.matrixWorld);
        projected.copy(world).project(this.camera);
        let visible = Math.abs(projected.x) <= 1 && Math.abs(projected.y) <= 1 && Math.abs(projected.z) <= 1;
        if (visible) visible = this.sectionAllows(world);
        if (visible) {
          ray.direction.copy(world).sub(origin).normalize();
          const beforeSurface = Math.max(0, origin.distanceTo(world) - tolerance) ** 2;
          visible = !this.pinBlockCache.some(block => {
            if (!ray.intersectsBox(block.box)) return false;
            const {world: vertices, index, start, end} = block;
            for (let i = start; i < end; i += 3) {
              a.fromArray(vertices, (index ? index[i] : i) * 3);
              b.fromArray(vertices, (index ? index[i+1] : i+1) * 3);
              c.fromArray(vertices, (index ? index[i+2] : i+2) * 3);
              if (ray.intersectTriangle(a, b, c, false, hit) && origin.distanceToSquared(hit) < beforeSurface &&
                  this.sectionAllows(hit)) return true;
            }
            return false;
          });
        }
        node.hidden = !visible;
        if (!visible) return;
        const x = (projected.x * .5 + .5) * canvasRect.width + (canvasRect.left - rect.left);
        const y = (-projected.y * .5 + .5) * canvasRect.height + (canvasRect.top - rect.top);
        const left = x > rect.width / 2;
        node.classList.toggle('to-left', left);
        node.classList.toggle('above', y > rect.height / 2);
        node.style.setProperty('--note-width', Math.min(180, (left ? x : rect.width-x) - 37) + 'px');
        node.style.setProperty('--body-height', Math.max(30, Math.min(130, Math.max(y,rect.height-y)-116)) + 'px');
        node.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
      });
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
      this.unbindPicking();
      for (const layer of [this.observationLayer, this.measureLayer, this.draftLayer, this.cutLayer]) removeGraphics(layer);
      this.clearAnnotations();
      this.controls.removeEventListener('change', this.onChange);
      this.controls.dispose();
      if (this.resources) this.resources.dispose();
      this.renderer.dispose();
    }
  }

  root.SpecimenViewer = SpecimenViewer;
})(window);
