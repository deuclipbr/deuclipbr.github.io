import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { TTFLoader } from 'three/examples/jsm/loaders/TTFLoader.js';
import { Font } from 'three/examples/jsm/loaders/FontLoader.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';
import { feature } from 'topojson-client';
import atlas from 'world-atlas/countries-10m.json';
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

  // 0 e 1: mapa real (Natural Earth)
  const K = 0.3, LON = -79.6, LAT = 22.9, px = (p) => [(p[0] - LON) * Math.cos(LAT * Math.PI / 180) * K, (p[1] - LAT) * K];
  const mapa = new THREE.Group(); sc.add(mapa);
  const cores = { Cuba: OR, 'United States of America': AZ };
  for (const f of feature(atlas, atlas.objects.countries).features) {
    const n = f.properties.name; if (!['Cuba', 'United States of America', 'Bahamas', 'Mexico', 'Jamaica', 'Haiti', 'Dominican Rep.', 'Cayman Is.'].includes(n)) continue;
    const m = mat(cores[n] ?? 0x5a4c43), shapes = [];
    for (const P of f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates) {
      if (!P[0].some(([a, b]) => a > -98 && a < -66 && b > 16 && b < 33)) continue;
      const pts = P[0].map(px).filter((q, i, A) => !i || i === A.length - 1 || i % (n === 'Cuba' ? 1 : 2) === 0).map((q) => new THREE.Vector2(...q));
      if (pts.length > 3) shapes.push(new THREE.Shape(pts));
    }
    const e = mesh(new THREE.ExtrudeGeometry(shapes, { depth: n === 'Cuba' ? 0.16 : 0.08, bevelEnabled: false }), m); mapa.add(e); if (n === 'Cuba') mapa.userData.cuba = e;
  }
  const mar = mesh(new THREE.PlaneGeometry(40, 40), mat(0x14192b, { roughness: 0.45 })); mar.position.z = -0.01; mapa.add(mar);
  const H = px([-82.35, 23.13]);
  const pino = new THREE.Group(); pino.position.set(H[0], H[1], 0.16); mapa.add(pino);
  const haste = mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.5, 12), mat(CR)); haste.rotation.x = Math.PI / 2; haste.position.z = 0.25; pino.add(haste);
  const bola = mesh(new THREE.SphereGeometry(0.1, 24, 16), mat(AM)); bola.position.z = 0.55; pino.add(bola);
  const aneis = [0, 1, 2].map(() => { const a = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 48), new THREE.MeshBasicMaterial({ color: AM, transparent: true, side: 2 })); a.position.z = 0.02; pino.add(a); return a; });

  // 2: "32" e drone
  const n32 = texto('32', 1.35, OR, 0.5); G[2].add(n32);
  const jatos = [0, 1, 2].map((i) => { const s = new THREE.Shape([[0, .5], [.07, .2], [.42, -.12], [.42, -.22], [.09, -.14], [.08, -.3], [.2, -.42], [.2, -.48], [0, -.42]].map((p) => new THREE.Vector2(...p))); const g = new THREE.Group(); for (const k of [1, -1]) { const m = mesh(new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: false }), mat(0xc9bfb3, { side: 2 })); m.scale.x = k; g.add(m); } g.scale.setScalar(0.85); G[2].add(g); return g; });
  const drone = new THREE.Group(); G[2].add(drone);
  drone.add(caixa(0.7, 0.26, 0.9, mat(CR), 0.12)); const olho = mesh(new THREE.SphereGeometry(0.1, 20, 14), mat(INK)); olho.position.set(0, -0.02, 0.45); drone.add(olho);
  const helices = []; for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const br = caixa(0.95, 0.07, 0.09, mat(0x5a4c43), 0.03); br.position.set(a * 0.55, 0.03, b * 0.45); br.rotation.y = -a * b * 0.6; drone.add(br); const mo = mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.18, 16), mat(INK)); mo.position.set(a * 0.95, 0.1, b * 0.72); drone.add(mo); const he = caixa(0.8, 0.02, 0.08, mat(OR), 0.01); he.position.set(a * 0.95, 0.21, b * 0.72); drone.add(he); helices.push(he); }

  // 3: Cuba nega / 1 ferido
  const pc = placa(bandeira.cuba, 1.7, 0.85); G[3].add(pc);
  const nega = texto('NEGA', 0.62, CR); G[3].add(nega);
  const um = texto('1', 1.7, AM, 0.45); G[3].add(um); const fer = texto('PESSOA FERIDA', 0.27, CR); G[3].add(fer);

  // 4: cabo que se rompe
  const bE = placa(bandeira.eua, 1.25, 0.66), bC = placa(bandeira.cuba, 1.25, 0.63); G[4].add(bE, bC);
  const cabo = [0, 1].map((i) => { const m = mesh(new THREE.BufferGeometry(), mat(i ? CR : AM)); G[4].add(m); return m; });
  // 5 e 7: citacoes
  const pb = placa(bandeira.brasil, 1.5, 1.05); G[5].add(pb); const q5 = [texto('INACEI', 0.42, CR), texto('TÁVEL', 0.42, CR)]; G[5].add(...q5);
  const pe = placa(bandeira.eua, 1.7, 0.895); G[7].add(pe); const q7 = [texto('"AINDA NÃO', 0.3, CR), texto('TERMINAMOS"', 0.3, OR)]; G[7].add(...q7);
  // 6: mesa com os 15 assentos do Conselho de Seguranca
  const mesa = new THREE.Group(); G[6].add(mesa);
  const tampo = mesh(new THREE.TorusGeometry(1.0, 0.13, 16, 64, Math.PI * 1.7), mat(0x9a6a43)); tampo.rotation.set(-Math.PI / 2, 0, -Math.PI * 0.35); tampo.scale.z = 0.6; mesa.add(tampo);
  const cad = []; for (let i = 0; i < 15; i++) { const a = -Math.PI * 0.35 + Math.PI * 1.7 * (i + 0.5) / 15; const c = caixa(0.2, 0.34, 0.2, mat(i === 6 || i === 8 ? AM : AZ), 0.06); c.position.set(Math.cos(a) * 1.33, 0.05, -Math.sin(a) * 1.33); c.rotation.y = a + Math.PI / 2; mesa.add(c); cad.push(c); }
  const pr = placa(bandeira.russia, 0.95, 0.63), pch = placa(bandeira.china, 0.95, 0.63); G[6].add(pr, pch);
  // 8: assinatura
  const deu = texto('DEU', 0.92, CR, 0.4), clip = texto('CLIP', 0.92, OR, 0.4); G[8].add(deu, clip);

  const pop = (o, t, s = 1) => { const k = Math.max(0.0001, back(t / 0.45)) * s; o.scale.setScalar(k); };
  return function desenhar(T) {
    let i = CENAS.findIndex((c) => T < c.fim); if (i < 0) i = CENAS.length - 1;
    const c = CENAS[i], t = T - c.ini, p = cl(t / (c.fim - c.ini)), w = (n) => T - c.p[n];
    G.forEach((g, k) => { g.visible = k === i; g.position.set(0, 0.72, 0); g.scale.setScalar(0.88); g.rotation.set(0, (p - 0.5) * 0.28, 0); });
    mapa.visible = i < 2; chao.visible = brilho.visible = parede.visible = i >= 2;
    cam.position.set(0.12, 1.0 + 0.1 * p, 12 - 0.7 * p); cam.lookAt(0.12, 0.05, 0);
    brilho.material.color.set([OR, OR, OR, AZ, OR, 0x009739, AZ, OR, OR][i]); parede.material.color.copy(brilho.material.color); brilho.material.opacity = 0.35 + 0.25 * Math.exp(-t * 4);
    if (i < 2) {
      mapa.position.set(0, 0.55, 0); mapa.rotation.x = -0.72;
      mapa.userData.cuba.scale.z = i ? 1 : 0.2 + 0.8 * back((T - 0.25) / 0.6);
      const a = i ? io(t / 1.6) : 0;
      mapa.scale.setScalar(1 + 0.06 * T + a * 1.1); mapa.position.x = -H[0] * a * 1.35 * 1.6; mapa.position.y = 0.55 - a * 0.1;
      pino.visible = i === 1; if (i) { pop(pino, t - 0.35, 0.75); aneis.forEach((r, k) => { const q = (t * 0.8 + k / 3) % 1; r.scale.setScalar(0.1 + q * 0.9); r.material.opacity = 1 - q; }); }
    }
    if (i === 2) {
      const b = w('bombas'), d = w('fabricava'), m = out(d / 0.5);
      jatos.forEach((j, k) => { const u = (T - c.p.caças) * 1.25 - k * 0.22; j.visible = u > -0.6 && b < 0.12; j.position.set((k - 1) * 0.95, -1.4 + u * 2.6 - (k === 1 ? -0.4 : 0), 0.9); j.rotation.set(-0.75, 0, 0); });
      n32.visible = b > 0; pop(n32, b, 1 - 0.45 * m); n32.position.set(0, m * 0.95, 0); n32.rotation.y = 0.25 * Math.exp(-Math.max(0, b) * 3);
      drone.visible = d > 0; pop(drone, d, 0.95); drone.position.set(0, -0.55 + Math.sin(t * 3) * 0.05, 0.3); drone.rotation.set(0.35, 0.5 + d * 0.25, 0); helices.forEach((h, k) => { h.rotation.y = t * 31 + k; });
    }
    if (i === 3) {
      const n = w('nega'), f = w('uma'), s = out(f / 0.45);
      pop(pc, t); pc.position.set(0, 0.62, 0); nega.visible = n > 0; pop(nega, n); nega.position.set(0, -0.35, 0.2);
      pc.position.x = nega.position.x = -5 * s; um.visible = f > 0; pop(um, f); um.position.set(0, 0.25, 0); fer.visible = f > 0.12; pop(fer, f - 0.12); fer.position.set(0, -1.0, 0.2); um.rotation.y = 0.5 * Math.exp(-Math.max(0, f) * 2.5);
    }
    if (i === 4) {
      const q = w('rompeu'), k = out(q / 0.5) * (q > 0 ? 1 : 0);
      pop(bE, t); pop(bC, t - 0.1); bE.position.set(-0.78 - 0.08 * k, 0.75 + 0.05 * k, 0); bC.position.set(0.78 + 0.08 * k, 0.75 - 0.05 * k, 0); bE.rotation.z = 0.1 * k; bC.rotation.z = -0.1 * k;
      const V = (x, y, z = 0) => new THREE.Vector3(x, y, z), z = Math.sin(q * 16) * 0.12 * Math.exp(-Math.max(0, q) * 3) * k;
      const L = [V(-0.78, 0.35), V(-0.75, -0.2), V(-0.4 - 0.38 * k + z, -0.55 - 0.15 * k), V(0 - 0.6 * k + z * 2, -0.62 - 0.45 * k)];
      [L, L.map((v) => V(-v.x, v.y))].forEach((P, j) => { cabo[j].geometry.dispose(); cabo[j].geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 32, 0.055, 12); cabo[j].visible = t > 0.25; });
    }
    if (i === 5) { const q = w('inaceitável'); pop(pb, t); pb.position.set(0, 0.6, 0); q5.forEach((m, k) => { m.visible = q > -0.05; pop(m, q + 0.05 - k * 0.1); m.position.set(0, -0.4 - k * 0.56, 0.2); }); }
    if (i === 6) { mesa.position.set(0, -0.75, 0); mesa.rotation.set(0.42, t * 0.12 - 0.15, 0); pop(mesa, w('pediram') + 0.5); mesa.visible = w('pediram') > -0.5; pop(pr, t); pop(pch, w('China')); pch.visible = w('China') > 0; pr.position.set(-0.62, 0.85, 0); pch.position.set(0.62, 0.85, 0); cad.forEach((x, k) => { x.position.y = 0.05 + ((k === 6 || k === 8) ? 0.14 * out(w('reunião') / 0.4) : 0); }); }
    if (i === 7) { const q = w('ainda'); pop(pe, t); pe.position.set(0, 0.55, 0); q7.forEach((m, k) => { m.visible = q > -0.05; pop(m, q + 0.05 - k * 0.45); if (k && q < 0.4) m.visible = false; m.position.set(0, -0.4 - k * 0.46, 0.2); }); }
    if (i === 8) { [deu, clip].forEach((m, k) => { pop(m, t - 0.05 - k * 0.12); m.position.set(0, 0.78 - k * 1.1, 0); m.rotation.y = 0.35 * Math.exp(-t * 2.5) * (k ? -1 : 1); }); }
    r.render(sc, cam);
  };
}
