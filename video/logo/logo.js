import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { TTFLoader } from 'three/examples/jsm/loaders/TTFLoader.js';
import { Font } from 'three/examples/jsm/loaders/FontLoader.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';
import { feature } from 'topojson-client';
import atlas from 'world-atlas/land-50m.json';
import ttf from '../noticia-cuba/src/archivo.ttf';
// paletas: [fundo claro, fundo escuro, texto CLIP, anel, cubo, tinta]
const PAL = {
  laranja: ['#ff7236', '#c92503', 0xff4212, 0xffc20e, 0xfff1dc, 0x17110d],
  azul: ['#1f4fd8', '#071a4d', 0xe0201b, 0xffc20e, 0xffffff, 0x0a1638],
  escuro: ['#3a4152', '#0c0f16', 0xff4212, 0xff4212, 0xffffff, 0x12151c],
  amarelo: ['#ffd84a', '#f2a900', 0xe0201b, 0xe0201b, 0xffffff, 0x17110d],
};
window.logo = (qual, pal = 'laranja', LW = 1080, LH = 1080) => {
  const [F1, F2, OR, AM, CR, INK] = PAL[pal] ?? PAL.laranja;
  const r = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); r.setSize(LW * 2, LH * 2, false); document.body.innerHTML = ''; document.body.append(r.domElement); r.domElement.style.cssText = `width:${LW}px;height:${LH}px;display:block`;
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  const sc = new THREE.Scene(); sc.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.03).texture; sc.environmentIntensity = 0.5;
  const cam = new THREE.PerspectiveCamera(28, LW / LH, 0.1, 50); cam.position.set(0, 0, 10);
  const k = new THREE.DirectionalLight(0xffffff, 2); k.position.set(-3.5, 5, 6); k.castShadow = true; k.shadow.mapSize.set(4096, 4096); k.shadow.radius = 9; k.shadow.bias = -0.0004; k.shadow.normalBias = 0.02; Object.assign(k.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 }); sc.add(k);
  const luz = (c, i, x, y, z) => { const l = new THREE.PointLight(c, i, 20); l.position.set(x, y, z); sc.add(l); };
  const M = (c, o = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.18, ...o });
  const S = (g, m) => { const x = new THREE.Mesh(g, m); x.castShadow = x.receiveShadow = true; return x; };
  const font = new Font(new TTFLoader().parse(ttf.buffer.slice(ttf.byteOffset, ttf.byteOffset + ttf.byteLength)));
  const T = (s, size, depth, m, lado) => { const g = new TextGeometry(s, { font, size, depth, curveSegments: 20, bevelEnabled: true, bevelSize: size * 0.022, bevelThickness: size * 0.05, bevelSegments: 6 }); g.computeBoundingBox(); const b = g.boundingBox; g.translate(-(b.min.x + b.max.x) / 2, -(b.min.y + b.max.y) / 2, 0); return S(g, lado ? [m, lado] : m); };
  const fundo = (a, b) => { if (window.TRANSP) return; const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d'), g = x.createRadialGradient(512, 430, 40, 512, 512, 700); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, 1024, 1024); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; sc.background = t; };
  const sombra = (z) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.ShadowMaterial({ opacity: 0.38 })); p.receiveShadow = true; p.position.z = z; sc.add(p); };
  const play = (R, d, m) => { const s = new THREE.Shape(), q = R * 0.22, P = [0, 1, 2].map((i) => new THREE.Vector2(R * Math.cos(i * 2.0944), R * Math.sin(i * 2.0944))); P.forEach((p, i) => { const a = P[(i + 2) % 3], n = P[(i + 1) % 3], A = p.clone().add(a.clone().sub(p).setLength(q)), B = p.clone().add(n.clone().sub(p).setLength(q)); i ? s.lineTo(A.x, A.y) : s.moveTo(A.x, A.y); s.quadraticCurveTo(p.x, p.y, B.x, B.y); }); s.closePath(); return S(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.07, bevelSegments: 8, curveSegments: 16 }), m); };
  const globo = (R, lon0, cor, mar, fino) => {
    const W = 2048, H = 1024, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true });
    const des = (blur) => { x.filter = 'none'; x.fillStyle = '#000'; x.fillRect(0, 0, W, H); x.filter = blur ? `blur(${blur}px)` : 'none'; x.fillStyle = '#fff'; x.beginPath(); for (const f of feature(atlas, atlas.objects.land).features) for (const P of f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates) for (const A of P) A.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo']((a + 180) / 360 * W, (90 - b) / 180 * H)); x.fill('evenodd'); return x.getImageData(0, 0, W, H).data; };
    const alt = des(3), g = new THREE.SphereGeometry(R, 1000, 500), p = g.attributes.position, uv = g.attributes.uv, col = new Float32Array(p.count * 3), a = new THREE.Color(cor), b = new THREE.Color(mar), q = new THREE.Color();
    for (let i = 0; i < p.count; i++) { const h = alt[(Math.min(H - 1, Math.floor((1 - uv.getY(i)) * H)) * W + Math.min(W - 1, Math.floor(uv.getX(i) * W))) * 4] / 255, s = Math.min(1, Math.max(0, (h - 0.3) / 0.4)), e = 1 + (fino ? 0.014 : 0.045) * s * s * (3 - 2 * s); p.setXYZ(i, p.getX(i) * e, p.getY(i) * e, p.getZ(i) * e); q.copy(b).lerp(a, h > 0.42 ? 1 : 0); q.toArray(col, i * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); const m = S(g, M(0xffffff, { vertexColors: true, ...(fino ? { roughness: 0.6, clearcoat: 0.25, clearcoatRoughness: 0.5 } : {}) })); m.rotation.y = -(lon0 + 90) * Math.PI / 180; const G = new THREE.Group(); G.add(m); return G;
  };
  if (qual === 1) { // globo + play
    fundo('#5a1a08', '#140a07'); luz(0xff5a20, 60, 4, -2, 3); luz(0xffc060, 40, -4, 3, -2);
    const g = globo(1.62, -52, OR, 0x2a1d17); g.rotation.set(0.12, 0, 0.16); sc.add(g);
    const anel = S(new THREE.TorusGeometry(2.02, 0.1, 32, 160), M(CR)); anel.rotation.set(1.28, 0.32, 0); sc.add(anel);
    const pl = play(0.78, 0.26, M(AM)); pl.position.set(0.05, -0.02, 1.95); pl.rotation.set(0.1, -0.28, 0); sc.add(pl);
  }
  if (qual === 2) { // monograma DC
    fundo('#ff7a3c', '#e02f06'); luz(0xffd9a0, 30, 4, 3, 4); sombra(-0.75);
    const g = new THREE.Group(); sc.add(g);
    const D = T('D', 2.0, 0.6, M(CR), M(0xd9b98f)), C = T('C', 2.0, 0.6, M(INK), M(0x4a2a1c)); D.position.set(-0.72, 0.42, 0); C.position.set(0.74, 0.22, 0.35); g.add(D, C);
    const f = S(new RoundedBoxGeometry(3.0, 0.62, 0.4, 8, 0.14), M(AM)); f.position.set(0, -1.16, 0.75); g.add(f);
    const n = T('NOTÍCIAS', 0.32, 0.08, M(INK)); n.position.set(0, -1.15, 0.95); g.add(n);
    g.rotation.set(-0.12, 0.3, 0.05); g.position.y = 0.05; g.scale.setScalar(0.96);
  }
  if (qual === 3) { // microfone de reportagem
    fundo(F1, F2); luz(0xffe0b0, 40, 4, 3, 4); sombra(-1.5);
    const g = new THREE.Group(); sc.add(g);
    const cab = S(new THREE.SphereGeometry(0.78, 96, 64), M(0x2a2422, { roughness: 0.75, clearcoat: 0.1 })); cab.position.y = 1.35; cab.scale.y = 1.06; g.add(cab);
    const N = 1500, pt = new THREE.InstancedMesh(new THREE.SphereGeometry(0.03, 10, 8), M(0x4d4440, { roughness: 0.5 }), N), m4 = new THREE.Matrix4(); for (let i = 0; i < N; i++) { const y = 1 - 2 * (i + 0.5) / N, q = Math.sqrt(1 - y * y), a = i * 2.399963; m4.makeTranslation(0.78 * q * Math.cos(a), 1.35 + 0.827 * y, 0.78 * q * Math.sin(a)); pt.setMatrixAt(i, m4); } pt.castShadow = true; g.add(pt);
    const an = S(new THREE.CylinderGeometry(0.6, 0.55, 0.2, 64), M(AM)); an.position.y = 0.6; g.add(an);
    const cubo = S(new RoundedBoxGeometry(1.75, 1.45, 1.75, 10, 0.16), M(CR)); cubo.position.y = -0.22; g.add(cubo);
    for (const [ry, dx, dz] of [[0, 0, 1], [Math.PI / 2, 1, 0]]) { const l = new THREE.Group(); const a = T('DEU', 0.46, 0.05, M(INK)), b = T('CLIP', 0.46, 0.05, M(OR)); a.position.y = 0.3; b.position.y = -0.3; l.add(a, b); l.position.set(dx * 0.875, -0.22, dz * 0.875); l.rotation.y = ry; g.add(l); }
    const cb = S(new THREE.CylinderGeometry(0.4, 0.3, 1.9, 64), M(INK)); cb.position.y = -1.85; g.add(cb);
    g.rotation.set(0.16, -0.5, -0.2); g.position.set(0.05, 0.02, 0); g.scale.setScalar(0.98);
  }
  if (qual === 4) { // globo + DC
    const [f1, f2, mar, terra, cD, cC, placa] = { azul: ['#1c49c4', '#050f30', 0x0d2f96, 0x5aa0ff, 0xffffff, 0xe3201b, 0], azulplaca: ['#1c49c4', '#050f30', 0x0d2f96, 0x5aa0ff, 0xffffff, 0xe3201b, 0xffc20e], laranja: ['#5a1a08', '#140a07', 0x2a1d17, 0xff4212, 0xfff1dc, 0xffc20e, 0], laranjaplaca: ['#5a1a08', '#140a07', 0x2a1d17, 0xff4212, 0xfff1dc, 0xffc20e, 0xfff1dc] }[pal];
    const az = !pal.startsWith('laranja'); fundo(f1, f2); luz(az ? 0x4d8dff : 0xff5a20, 60, 4, -2, 3); luz(az ? 0x9cc4ff : 0xffc060, 40, -4, 3, -2);
    const y = placa ? 0.22 : 0, g = globo(1.68, -52, terra, mar); g.rotation.set(0.12, 0, 0.16); g.position.y = y; sc.add(g);
    const anel = S(new THREE.TorusGeometry(2.08, 0.1, 32, 160), M(0xffffff)); anel.rotation.set(1.28, 0.32, 0); anel.position.y = y; sc.add(anel);
    const L = new THREE.Group(), D = T('D', 1.42, 0.42, M(cD), M(az ? 0xa9bfe8 : 0xc9a57c)), C = T('C', 1.42, 0.42, M(cC), M(az ? 0x8c0f10 : 0xb97a00)); D.position.set(-0.56, 0.06, 0); C.position.set(0.56, -0.06, 0.22); L.add(D, C); L.position.set(0, y - 0.02, 1.75); L.rotation.set(-0.08, 0.24, 0.05); sc.add(L);
    if (placa) { const p = new THREE.Group(), b = S(new RoundedBoxGeometry(2.3, 0.5, 0.3, 8, 0.12), M(placa)), n = T('NOTÍCIAS', 0.26, 0.06, M(0x0a1638)); n.position.z = 0.15; p.add(b, n); p.position.set(0, -1.13, 2.1); p.rotation.copy(L.rotation); sc.add(p); }
  }
  if (qual === 5) { // plano de fundo: horizonte do globo, America do Sul no centro
    const pe = LH > LW; fundo('#34110a', '#0c0605'); sc.environmentIntensity = 0.16; k.intensity = 0.9; k.position.set(-5, 6, 2); luz(0xff5a20, 70, 5, 2.5, -1); luz(0xffb050, 40, -5, 3, -1);
    const R = pe ? 2.0 : 3.3, y = pe ? -2.15 : -3.35, g = globo(R, -57, 0xe23c0c, 0x1d1410, true); g.rotation.set(pe ? -0.5 : -0.95, 0, 0.08); g.position.y = y; sc.add(g);
    const an = (q, e, c) => { const a = S(new THREE.TorusGeometry(R * q, e, 24, 300), M(c)); a.rotation.set(pe ? 1.3 : 1.2, 0.22, 0); a.position.y = y + (pe ? 0.75 : 1.3); sc.add(a); };
    an(1.16, 0.04, 0xffffff); an(1.23, 0.018, 0xffc20e);
    const tx = T('NOTÍCIAS', pe ? 0.29 : 0.74, pe ? 0.14 : 0.26, M(0xfff1dc), M(0xff4212)); tx.position.set(0, pe ? 0.42 : 1.02, 0.3); tx.rotation.set(-0.12, 0.16, 0); sc.add(tx);
    const fr = new THREE.DirectionalLight(0xfff2e0, 1.5); fr.position.set(0, 1, 8); fr.target = tx; sc.add(fr);
    let v = 7; const rnd = () => (v = (v * 16807) % 2147483647) / 2147483647; const m = new THREE.MeshBasicMaterial({ color: 0xffd9b0 });
    for (let i = 0; i < 110; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.008 + rnd() * 0.018, 8, 6), m); p.position.set((rnd() - 0.5) * 14, (rnd() - 0.5) * 12, -4); sc.add(p); }
  }
  r.render(sc, cam);
};
