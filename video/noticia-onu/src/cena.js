import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { TTFLoader } from 'three/examples/jsm/loaders/TTFLoader.js';
import { Font } from 'three/examples/jsm/loaders/FontLoader.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';
import ttf from './archivo.ttf';

const OR = 0xff4b1f, CR = 0xfff1dc, AM = 0xffc917, AZ = 0x2b4bff, INK = 0x15110e;
const cl = (x) => Math.min(1, Math.max(0, x));
const out = (x) => 1 - Math.pow(1 - cl(x), 4);
const io = (x) => { x = cl(x); return x * x * (3 - 2 * x); };
const back = (x) => { x = cl(x) - 1; return 1 + 2.4 * x * x * x + 1.4 * x * x; };

export function iniciar(canvas, CENAS) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  r.setPixelRatio(1); r.setSize(1080, 1920, false);
  r.toneMapping = THREE.NoToneMapping; r.shadowMap.enabled = true;
  const sc = new THREE.Scene(); sc.background = new THREE.Color(0x0b0807); sc.fog = new THREE.Fog(0x0b0807, 13, 24);
  const pm = new THREE.PMREMGenerator(r); sc.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; sc.environmentIntensity = 0.32;
  const cam = new THREE.PerspectiveCamera(35, 1080 / 1920, 0.1, 60);
  const key = new THREE.DirectionalLight(0xfff4ea, 1.9); key.position.set(-3, 7, 6); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -4, right: 4, top: 5, bottom: -4 }); sc.add(key);
  const rim = new THREE.PointLight(OR, 30, 14); rim.position.set(3, 3, -3); sc.add(rim);

  const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.38, metalness: 0.05, ...o });
  const mesh = (g, m) => { const x = new THREE.Mesh(g, m); x.castShadow = x.receiveShadow = true; return x; };
  const caixa = (w, h, d, m, rad = 0.12) => mesh(new RoundedBoxGeometry(w, h, d, 4, rad), m);
  const font = new Font(new TTFLoader().parse(ttf.buffer.slice(ttf.byteOffset, ttf.byteOffset + ttf.byteLength)));
  const texto = (s, size, c, depth = 0.22) => {
    const g = new TextGeometry(s, { font, size, depth, curveSegments: 6, bevelEnabled: true, bevelSize: size * 0.015, bevelThickness: size * 0.03, bevelSegments: 2 });
    g.computeBoundingBox(); const b = g.boundingBox; g.translate(-(b.min.x + b.max.x) / 2, -(b.min.y + b.max.y) / 2, -depth / 2);
    return mesh(g, mat(c));
  };
  const estrela = (x, cx, cy, R, c, rot = 0) => { x.fillStyle = c; x.beginPath(); for (let i = 0; i < 10; i++) { const a = rot - Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? R * 0.382 : R; x.lineTo(cx + q * Math.cos(a), cy + q * Math.sin(a)); } x.fill(); };
  const tela = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const bandeira = {
    eua: tela(760, 400, (x, w, h) => { for (let i = 0; i < 13; i++) { x.fillStyle = i % 2 ? '#fff' : '#B31942'; x.fillRect(0, i * h / 13, w, h / 13 + 1); } const cw = 304, ch = h * 7 / 13; x.fillStyle = '#0A3161'; x.fillRect(0, 0, cw, ch); for (let l = 0; l < 9; l++) for (let k = 0; k < (l % 2 ? 5 : 6); k++) estrela(x, cw / 12 * (l % 2 ? 2 * k + 2 : 2 * k + 1), ch / 10 * (l + 1), 12, '#fff'); }),
    cuba: tela(800, 400, (x, w, h) => { for (let i = 0; i < 5; i++) { x.fillStyle = i % 2 ? '#fff' : '#002A8F'; x.fillRect(0, i * h / 5, w, h / 5 + 1); } x.fillStyle = '#CB1515'; x.beginPath(); x.moveTo(0, 0); x.lineTo(h * 0.866, h / 2); x.lineTo(0, h); x.fill(); estrela(x, h * 0.2887, h / 2, h / 6.5, '#fff'); }),
    brasil: tela(800, 560, (x, w, h) => { x.fillStyle = '#009739'; x.fillRect(0, 0, w, h); x.fillStyle = '#FEDD00'; x.beginPath(); x.moveTo(68, h / 2); x.lineTo(w / 2, 68); x.lineTo(w - 68, h / 2); x.lineTo(w / 2, h - 68); x.fill(); x.fillStyle = '#012169'; x.beginPath(); x.arc(w / 2, h / 2, 140, 0, 7); x.fill(); x.save(); x.clip(); x.strokeStyle = '#fff'; x.lineWidth = 22; x.beginPath(); x.arc(w / 2 - 80, h / 2 + 320, 330, 0, 7); x.stroke(); x.restore(); [[-60, 40], [-20, 75], [30, 55], [70, 85], [-90, 60], [10, 105], [55, 30]].forEach(([a, b]) => estrela(x, w / 2 + a, h / 2 + b, 9, '#fff')); }),
    russia: tela(600, 400, (x, w, h) => ['#fff', '#0039A6', '#D52B1E'].forEach((c, i) => { x.fillStyle = c; x.fillRect(0, i * h / 3, w, h / 3 + 1); })),
    china: tela(600, 400, (x, w, h) => { x.fillStyle = '#EE1C25'; x.fillRect(0, 0, w, h); const u = 20; estrela(x, 5 * u, 5 * u, 3 * u, '#FFFF00'); [[10, 2], [12, 4], [12, 7], [10, 9]].forEach(([a, b]) => estrela(x, a * u, b * u, u, '#FFFF00', Math.atan2(5 - b, 5 - a) + Math.PI / 2)); }),
  };
  const placa = (tex, w, h) => { const g = new THREE.Group(); g.add(caixa(w + 0.14, h + 0.14, 0.24, mat(CR), 0.08)); const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 })); p.position.z = 0.123; g.add(p); return g; };

  // estudio
  const chao = mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ color: 0x1b1512, roughness: 0.6 })); chao.rotation.x = -Math.PI / 2; chao.position.y = -0.95; sc.add(chao);
  const luz = tela(256, 256, (x) => { const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(255,255,255,.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); });
  const brilho = new THREE.Mesh(new THREE.PlaneGeometry(7, 5), new THREE.MeshBasicMaterial({ map: luz, color: OR, transparent: true, opacity: 0.5, depthWrite: false })); brilho.rotation.x = -Math.PI / 2; brilho.position.y = -0.94; sc.add(brilho);
  const parede = new THREE.Mesh(new THREE.PlaneGeometry(13, 13), new THREE.MeshBasicMaterial({ map: luz, transparent: true, opacity: 0.3, depthWrite: false, fog: false })); parede.position.set(0, 1.2, -5); sc.add(parede);
  const G = CENAS.map(() => { const g = new THREE.Group(); sc.add(g); return g; });

  const pop = (o, t, s = 1) => { o.visible = t > 0; o.scale.setScalar(Math.max(0.0001, back(t / 0.45)) * s); };
  const V0 = 0xe3201b;
  // mesa do Conselho de Seguranca: 15 assentos
  const fazMesa = (g) => {
    const m = new THREE.Group(); g.add(m); const ab = -Math.PI * 0.35, arco = Math.PI * 1.7;
    const t = mesh(new THREE.TorusGeometry(1.0, 0.13, 16, 64, arco), mat(0x9a6a43)); t.rotation.set(-Math.PI / 2, 0, ab); t.scale.z = 0.6; m.add(t);
    m.userData.cad = Array.from({ length: 15 }, (_, i) => { const a = ab + arco * (i + 0.5) / 15, c = caixa(0.2, 0.34, 0.2, mat(AZ), 0.06); c.position.set(Math.cos(a) * 1.33, 0.05, -Math.sin(a) * 1.33); c.rotation.y = a + Math.PI / 2; m.add(c); return c; });
    return m;
  };
  const m0 = fazMesa(G[0]), sem = [texto('SEM', 0.62, CR), texto('VOTAÇÃO', 0.44, OR)]; G[0].add(...sem);
  const m1 = fazMesa(G[1]); [6, 8].forEach((k) => { m1.userData.cad[k].material = mat(AM); });
  const par = (g) => { const a = placa(bandeira.russia, 0.95, 0.63), b = placa(bandeira.china, 0.95, 0.63); g.add(a, b); return [a, b]; };
  const p1 = par(G[1]), p4 = par(G[4]);
  const cit = (g, tex, w, h, linhas) => { const b = placa(tex, w, h); g.add(b); const q = linhas.map(([s, z, c]) => { const x = texto(s, z, c); g.add(x); return x; }); return { b, q }; };
  const c2 = cit(G[2], bandeira.eua, 1.7, 0.895, [['"CUMPRIU', 0.4, CR], ['SEU DEVER"', 0.4, OR]]);
  const c3 = cit(G[3], bandeira.cuba, 1.7, 0.85, [['"INACEI', 0.42, CR], ['TÁVEL"', 0.42, CR]]);
  const c4 = texto('CONDENAM', 0.38, CR); G[4].add(c4);
  const c5 = cit(G[5], bandeira.brasil, 1.5, 1.05, [['"FICÇÃO"', 0.5, AM]]);
  const b6 = placa(bandeira.eua, 1.9, 1.0), veto = texto('VETO', 0.86, V0, 0.4); G[6].add(b6, veto);
  // plenario da Assembleia Geral: 193 assentos em arcos
  const pl = new THREE.Group(); G[7].add(pl); const F = [21, 24, 27, 30, 33, 36, 22], N = 193, ass = new THREE.InstancedMesh(new RoundedBoxGeometry(0.075, 0.12, 0.075, 2, 0.02), mat(0xffffff), N); ass.castShadow = true; pl.add(ass);
  const M4 = new THREE.Matrix4(), cor = new THREE.Color(), pos = []; F.forEach((n, f) => { for (let i = 0; i < n; i++) { const a = Math.PI * (0.06 + 0.88 * (n === 22 ? (i + 7.5) / 36 : i / (n - 1))), R = 0.62 + f * 0.16; pos.push([Math.cos(a) * R, f * 0.07, -Math.sin(a) * R]); } });
  pos.forEach((p, i) => { ass.setMatrixAt(i, M4.makeTranslation(...p)); ass.setColorAt(i, cor.set(i === 100 ? OR : i % 9 === 4 ? AM : AZ)); });
  const trib = caixa(0.42, 0.3, 0.2, mat(0x9a6a43), 0.05); trib.position.set(0, 0.05, 0); pl.add(trib);
  const b7 = placa(bandeira.cuba, 1.3, 0.65), nao = [texto('NÃO', 0.42, CR), texto('OBRIGA', 0.42, OR)]; G[7].add(b7, ...nao);

  return function desenhar(T) {
    let i = CENAS.findIndex((c) => T < c.fim); if (i < 0) i = CENAS.length - 1;
    const c = CENAS[i], t = T - c.ini, p = cl(t / (c.fim - c.ini)), w = (n) => T - c.p[n];
    G.forEach((g, k) => { g.visible = k === i; g.position.set(0, 0.72, 0); g.scale.setScalar(0.88); g.rotation.set(0, (p - 0.5) * 0.28, 0); });
    cam.position.set(0.12, 1.0 + 0.1 * p, 12 - 0.7 * p); cam.lookAt(0.12, 0.05, 0);
    brilho.material.color.set([AZ, AZ, OR, AZ, OR, 0x009739, V0, AZ, OR][i]); parede.material.color.copy(brilho.material.color); brilho.material.opacity = 0.35 + 0.25 * Math.exp(-t * 4);
    const linhas = (q, t0, y, passo, d = 0.1) => q.forEach((m, k) => { pop(m, t0 - k * d); m.position.set(0, y - k * passo, 0.2); });
    if (i === 0) { const q = w('sem'), k = q > -0.15 ? io((q + 0.15) / 0.35) : 0; m0.scale.setScalar(1.12 - 0.3 * k); m0.position.set(0, 0.15 - 0.95 * k, 0); m0.rotation.set(0.5, -0.35 + t * 0.13, 0); m0.userData.cad.forEach((x, n) => { x.position.y = 0.05 + 0.1 * Math.max(0, Math.sin(t * 5 - n * 0.5)) * (1 - k); }); pop(sem[0], q); sem[0].position.set(0, 0.92, 0.2); pop(sem[1], w('votação')); sem[1].position.set(0, 0.22, 0.2); }
    if (i === 1) { pop(m1, t + 0.1); m1.position.set(0, -0.75, 0); m1.rotation.set(0.42, t * 0.12 - 0.15, 0); [6, 8].forEach((k) => { m1.userData.cad[k].position.y = 0.05 + 0.14 * out(w('pedido') / 0.4) * (w('pedido') > 0 ? 1 : 0); }); pop(p1[0], w('Rússia')); pop(p1[1], w('China')); p1[0].position.set(-0.62, 0.85, 0); p1[1].position.set(0.62, 0.85, 0); }
    if (i === 2) { pop(c2.b, t); c2.b.position.set(0, 0.6, 0); pop(c2.q[0], w('cumpriu')); pop(c2.q[1], w('seu')); c2.q[0].position.set(0, -0.38, 0.2); c2.q[1].position.set(0, -0.94, 0.2); }
    if (i === 3) { pop(c3.b, t); c3.b.position.set(0, 0.6, 0); linhas(c3.q, w('inaceitável'), -0.38, 0.6); }
    if (i === 4) { pop(p4[0], t); pop(p4[1], w('China')); p4[0].position.set(-0.62, 0.55, 0); p4[1].position.set(0.62, 0.55, 0); pop(c4, w('condenaram')); c4.position.set(0, -0.4, 0.2); }
    if (i === 5) { pop(c5.b, t); c5.b.position.set(0, 0.55, 0); linhas(c5.q, w('ficção'), -0.62, 0.6); }
    if (i === 6) { pop(b6, t); const q = w('veto'), k = cl(q / 0.16); b6.position.set(0, 0.2 + (q > 0.16 ? 0.05 * Math.sin((q - 0.16) * 40) * Math.exp(-(q - 0.16) * 9) : 0), 0); b6.rotation.z = q > 0.16 ? -0.05 : 0; veto.visible = q > 0; veto.scale.setScalar(2.6 - 1.6 * k * k); veto.position.set(0, 0.1, 0.45); veto.rotation.z = 0.12; }
    if (i === 7) { const q = w('obriga'); pop(pl, t + 0.1); pl.position.set(0, -0.72, 0.2); pl.rotation.set(0.5, t * 0.08 - 0.25, 0); const s = out((q + 0.3) / 0.4) * (q > -0.3 ? 1 : 0); pop(b7, w('Assembleia')); b7.position.set(-5 * s, 0.95, 0); pop(nao[0], q + 0.19); pop(nao[1], q); nao[0].position.set(0, 1.12, 0.2); nao[1].position.set(0, 0.6, 0.2); }
    r.render(sc, cam);
  };
}
