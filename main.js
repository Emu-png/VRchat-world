// 夜の街角カフェ 〜屋上から見る街〜
// ワールド構成の3Dプレビュー(three.js)
// 座標系: X=左右, Y=上下, Z=奥行き。単位はメートル。
// ビルA = カフェ(1F) + カジノ(3F) + 装飾屋上
// ビルB = コンビニ(1F) + 屋上(夜景ビュー)
// 中央に街路(歩ける)

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { VRButton } from 'three/addons/webxr/VRButton.js';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';

// ===================== 基本設定 =====================
// モバイル判定(描画設定より先に定義)
const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);

const canvas = document.getElementById('scene');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: !isMobile });
} catch (err) {
  const box = document.getElementById('error-box');
  if (box) {
    document.getElementById('error-text').textContent = 'WebGL初期化失敗: ' + err.message;
    box.classList.remove('hidden');
  }
  throw err;
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.0 : 1.5));
renderer.setSize(window.innerWidth, window.innerHeight);
// モバイル性能を優先して影はオフ(軽量化)
renderer.shadowMap.enabled = !isMobile;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.35;
renderer.xr.enabled = true;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b1026);
scene.fog = new THREE.FogExp2(0x0b1026, 0.0035);

const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 2000);
camera.position.set(0, 1.6, 20);

// ===================== ライティング =====================
const hemi = new THREE.HemisphereLight(0x8ea4ff, 0x1a1a2a, 0.55);
scene.add(hemi);

// カフェ室内専用の環境光(店内を明るく保つ)
const cafeAmbient = new THREE.PointLight(0xffe0b8, 20, 18, 1.5);
cafeAmbient.position.set(-14, 3.0, 0);
scene.add(cafeAmbient);
const cafeAmbient2 = new THREE.PointLight(0xffd0a0, 14, 14, 1.5);
cafeAmbient2.position.set(-14, 2.0, 7);
scene.add(cafeAmbient2);
const cafeAmbient3 = new THREE.PointLight(0xffd0a0, 14, 14, 1.5);
cafeAmbient3.position.set(-14, 2.0, -7);
scene.add(cafeAmbient3);

const moon = new THREE.DirectionalLight(0xaac4ff, 0.7);
moon.position.set(-30, 60, -20);
moon.castShadow = false;
scene.add(moon);

// ===================== マテリアル =====================
const mat = {
  road: new THREE.MeshStandardMaterial({ color: 0x2a2e40, roughness: 0.95 }),
  sidewalk: new THREE.MeshStandardMaterial({ color: 0x3a3f55, roughness: 0.9 }),
  buildingA: new THREE.MeshStandardMaterial({ color: 0x1a2038, roughness: 0.85 }),
  buildingB: new THREE.MeshStandardMaterial({ color: 0x151a30, roughness: 0.85 }),
  cafeWall: new THREE.MeshStandardMaterial({ color: 0x3a2a1e, roughness: 0.8 }),
  cafeFloor: new THREE.MeshStandardMaterial({ color: 0x2a2018, roughness: 0.7 }),
  cafeWarm: new THREE.MeshStandardMaterial({ color: 0xffd9a0, emissive: 0xffb060, emissiveIntensity: 0.7 }),
  convWall: new THREE.MeshStandardMaterial({ color: 0x22352c, roughness: 0.8 }),
  convFloor: new THREE.MeshStandardMaterial({ color: 0x1b2a24, roughness: 0.7 }),
  convLight: new THREE.MeshStandardMaterial({ color: 0xd8ffe8, emissive: 0x9fffc8, emissiveIntensity: 1.0 }),
  casinoWall: new THREE.MeshStandardMaterial({ color: 0x2a1a33, roughness: 0.7 }),
  casinoFloor: new THREE.MeshStandardMaterial({ color: 0x24122e, roughness: 0.5, metalness: 0.3 }),
  neonPink: new THREE.MeshStandardMaterial({ color: 0xff4fa0, emissive: 0xff2f8f, emissiveIntensity: 2.0 }),
  neonCyan: new THREE.MeshStandardMaterial({ color: 0x4fe8ff, emissive: 0x2fd8ff, emissiveIntensity: 2.0 }),
  neonGold: new THREE.MeshStandardMaterial({ color: 0xffcf5c, emissive: 0xffa500, emissiveIntensity: 1.6 }),
  rooftopFloor: new THREE.MeshStandardMaterial({ color: 0x2a2e42, roughness: 0.9 }),
  glass: new THREE.MeshStandardMaterial({
    color: 0x9fd4ff,
    transparent: true,
    opacity: 0.18,
    roughness: 0.05,
    metalness: 0.2,
    side: THREE.DoubleSide,
  }),
  wood: new THREE.MeshStandardMaterial({ color: 0x5a3f28, roughness: 0.7 }),
  metal: new THREE.MeshStandardMaterial({ color: 0x8890a8, roughness: 0.4, metalness: 0.8 }),
  plant: new THREE.MeshStandardMaterial({ color: 0x2e6b3e, roughness: 0.9 }),
  dummy: new THREE.MeshStandardMaterial({ color: 0x10152a, roughness: 1.0 }),
  distant: new THREE.MeshStandardMaterial({ color: 0x121833, roughness: 0.9 }),
};

// 発光窓のテクスチャ(遠景ビル用)
function makeWindowTexture() {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#121833';
  ctx.fillRect(0, 0, 128, 256);
  for (let y = 8; y < 256; y += 16) {
    for (let x = 8; x < 128; x += 18) {
      const r = Math.random();
      if (r < 0.55) {
        ctx.fillStyle = r < 0.3 ? '#ffd77a' : (r < 0.42 ? '#9fd4ff' : '#ffe9b0');
        ctx.globalAlpha = 0.35 + Math.random() * 0.6;
        ctx.fillRect(x, y, 7, 9);
      }
    }
  }
  ctx.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}
const windowTex = makeWindowTexture();
const sharedWindowMat = new THREE.MeshStandardMaterial({ map: windowTex, emissiveMap: windowTex, emissive: 0xffffff, emissiveIntensity: 0.6, roughness: 0.9 });

// ===================== ヘルパー =====================
function box(w, h, d, material, x, y, z, opts = {}) {
  const geo = new THREE.BoxGeometry(w, h, d);
  const mesh = new THREE.Mesh(geo, material);
  mesh.position.set(x, y, z);
  if (opts.rotY) mesh.rotation.y = opts.rotY;
  mesh.castShadow = opts.cast !== false;
  mesh.receiveShadow = true;
  scene.add(mesh);
  return mesh;
}

function addText(text, size, color, x, y, z, opts = {}) {
  const c = document.createElement('canvas');
  const pad = 32;
  const fs = 64;
  const ctx = c.getContext('2d');
  ctx.font = `bold ${fs}px "Hiragino Sans", "Noto Sans JP", sans-serif`;
  const w = ctx.measureText(text).width;
  c.width = Math.ceil(w + pad * 2);
  c.height = fs + pad * 2;
  const ctx2 = c.getContext('2d');
  ctx2.font = `bold ${fs}px "Hiragino Sans", "Noto Sans JP", sans-serif`;
  ctx2.fillStyle = color;
  ctx2.textBaseline = 'middle';
  ctx2.fillText(text, pad, c.height / 2);
  const tex = new THREE.CanvasTexture(c);
  tex.minFilter = THREE.LinearFilter;
  const aspect = c.width / c.height;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  sprite.scale.set(size * aspect, size, 1);
  sprite.position.set(x, y, z);
  scene.add(sprite);
  return sprite;
}

// ===================== 地面・街路 =====================
// 地面
const ground = box(200, 0.2, 200, mat.dummy, 0, -0.1, 0);
ground.receiveShadow = true;

// 街路(歩ける): ビルA(x=-19..-9) と ビルB(x=9..19) の間 / 幅18m
const road = box(16, 0.02, 80, mat.road, 0, 0.01, 0);
road.receiveShadow = true;

// 歩道
box(2.5, 0.12, 80, mat.sidewalk, -6.75, 0.06, 0);
box(2.5, 0.12, 80, mat.sidewalk, 6.75, 0.06, 0);

// 路面の破線
const dashMat = new THREE.MeshStandardMaterial({ color: 0xffcf5c, emissive: 0xffcf5c, emissiveIntensity: 0.6 });
for (let z = -36; z <= 36; z += 6) {
  box(0.18, 0.02, 2.2, dashMat, 0, 0.03, z);
}

// 街灯
function streetLamp(x, z) {
  const pole = box(0.12, 5, 0.12, mat.metal, x, 2.5, z);
  const arm = box(1.0, 0.08, 0.08, mat.metal, x + (x < 0 ? 0.5 : -0.5), 5, z);
  const lampMat = new THREE.MeshStandardMaterial({ color: 0xffe9a8, emissive: 0xffe9a8, emissiveIntensity: 2.2 });
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), lampMat);
  lamp.position.set(x + (x < 0 ? 0.95 : -0.95), 4.95, z);
  scene.add(lamp);
  const pl = new THREE.PointLight(0xffe9a8, 12, 12, 2);
  pl.position.copy(lamp.position);
  scene.add(pl);
}
[-28, -14, 0, 14, 28].forEach((z) => { streetLamp(-7.7, z); });

// 自販機
function vendingMachine(x, z, color) {
  box(1.0, 1.9, 0.7, new THREE.MeshStandardMaterial({ color: 0x2a2e40, roughness: 0.6 }), x, 0.95, z);
  const front = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.9 });
  box(0.9, 1.5, 0.02, front, x, 1.05, z + 0.36);
}
vendingMachine(-7.9, 4, 0xff5a5a);
vendingMachine(-7.9, 5.2, 0x5aa8ff);

// ===================== ビルA(カフェ + カジノ) =====================
// ビルA: x=-19..-9, z=-10..10
const A = { x: -13, z: 0, w: 7.5, d: 10 };
const floorH = 4; // 1F天井高

// 1F カフェ — 内装は cafe-interior.js で作り込む
// ここでは2F床のみ(1Fの外殻は内装側で作る)
box(A.w, 0.1, A.d, mat.dummy, A.x, 4.0, A.z); // 2F床

// カフェ内装(作り込み)
const cafeGroup = new THREE.Group();
scene.add(cafeGroup);
window.buildCafeInterior(THREE, cafeGroup, addText);

// カフェ看板
addText('CAFE', 1.4, '#ffd9a0', A.x, 4.6, 8.1);


// ===== 外観用ヘルパー(中空の建物) =====
const officeMat = new THREE.MeshStandardMaterial({ color: 0x151a2e, roughness: 0.85 });
const officeWin = new THREE.MeshStandardMaterial({ color: 0x223052, emissive: 0xffd77a, emissiveIntensity: 0.35, roughness: 0.4 });
const facadeMat = new THREE.MeshStandardMaterial({ color: 0x1b2340, roughness: 0.9 });

// 建物の外壁を4枚の壁として作る(中空)。窓の帯は壁の面に埋め込む
function buildingShell(b, y0, y1, wallMat, winMat, opts = {}) {
  const h = y1 - y0;
  const cy = (y0 + y1) / 2;
  const t = 0.25; // 壁の厚み
  // 前後
  box(b.w, h, t, wallMat, b.x, cy, b.z + b.d / 2, { cast: false });
  box(b.w, h, t, wallMat, b.x, cy, b.z - b.d / 2, { cast: false });
  // 左右
  box(t, h, b.d, wallMat, b.x - b.w / 2, cy, b.z, { cast: false });
  box(t, h, b.d, wallMat, b.x + b.w / 2, cy, b.z, { cast: false });

  // 窓の帯(前後左右)
  if (winMat) {
    const winH = Math.min(1.4, h * 0.45);
    const winY = cy;
    box(b.w * 0.86, winH, 0.06, winMat, b.x, winY, b.z + b.d / 2 + 0.14, { cast: false });
    box(b.w * 0.86, winH, 0.06, winMat, b.x, winY, b.z - b.d / 2 - 0.14, { cast: false });
    box(0.06, winH, b.d * 0.86, winMat, b.x - b.w / 2 - 0.14, winY, b.z, { cast: false });
    box(0.06, winH, b.d * 0.86, winMat, b.x + b.w / 2 + 0.14, winY, b.z, { cast: false });
  }
  // 床スラブ(階の区切り)
  if (opts.slab) {
    box(b.w, 0.15, b.d, facadeMat, b.x, y1, b.z, { cast: false });
  }
}

// ビルA: 7階建て
// 2F(4.0-7.0) — 1Fカフェの外殻と重ならないよう、1Fはカフェ内装の外壁を使う
buildingShell(A, 4.0, 7.0, facadeMat, officeWin, { slab: false });
// 3Fカジノ(7.0-11.0)は内装済みなので外壁は内装の壁を使う
// 4〜7F オフィス(3m刻み)
for (let f = 0; f < 4; f++) {
  const y0 = 11.0 + f * 3.0;
  buildingShell(A, y0, y0 + 3.0, facadeMat, officeWin, { slab: true });
}
// 屋上は23mへ
const A_TOP = 23.0;

// 3F カジノ: y=7..11
const casinoY = 9;
box(A.w, 0.1, A.d, mat.casinoFloor, A.x, 7.05, A.z);
box(A.w, 0.1, A.d, mat.casinoFloor, A.x, 11, A.z);

box(A.w, 4, 0.2, mat.casinoWall, A.x, 9, -7.5);
box(0.2, 4, A.d, mat.casinoWall, -19, 9, A.z);
box(0.2, 4, A.d, mat.casinoWall, -9, 9, A.z);
// 前面は大きな窓(街が見える)
box(A.w, 4, 0.1, mat.glass, A.x, 9, 7.5, { cast: false });
// 窓枠
box(A.w, 0.15, 0.2, mat.neonGold, A.x, 11.05, 7.6);
box(A.w, 0.15, 0.2, mat.neonGold, A.x, 6.95, 7.6);

// カジノ内装(床 y=7.05 基準)
const C_FLOOR = 7.05;
function casinoTable(x, z) {
  const table = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.12, 24), new THREE.MeshStandardMaterial({ color: 0x0d3b2e, roughness: 0.5 }));
  table.position.set(x, C_FLOOR + 0.95, z);
  table.castShadow = true;
  scene.add(table);
  box(0.3, 0.95, 0.3, mat.metal, x, C_FLOOR + 0.47, z);
  // 縁
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.06, 8, 24), mat.neonGold);
  rim.rotation.x = Math.PI / 2;
  rim.position.set(x, C_FLOOR + 1.01, z);
  scene.add(rim);
}
casinoTable(-14, 4);
casinoTable(-11, 4);
casinoTable(-13, -4);

// スロットマシン列(奥壁)
for (let i = 0; i < 5; i++) {
  const x = -17 + i * 1.9;
  box(1.0, 1.7, 0.7, new THREE.MeshStandardMaterial({ color: 0x1a1030, roughness: 0.5, metalness: 0.4 }), x, C_FLOOR + 0.85, -9.2);
  box(0.8, 0.5, 0.02, mat.neonCyan, x, C_FLOOR + 1.25, -8.82);
  box(0.6, 0.3, 0.02, mat.neonPink, x, C_FLOOR + 0.75, -8.82);
}
// バーカウンター
box(5, 1.1, 0.9, new THREE.MeshStandardMaterial({ color: 0x120a1e, roughness: 0.4, metalness: 0.5 }), -15, C_FLOOR + 0.55, 8);
box(5, 0.1, 1.0, mat.neonPink, -15, C_FLOOR + 1.15, 8);
// ラウンジソファ
box(2.5, 0.5, 0.9, new THREE.MeshStandardMaterial({ color: 0x4a1f3a, roughness: 0.8 }), -10.5, C_FLOOR + 0.25, 6);

// カジノ照明(ネオン)
const casinoLight1 = new THREE.PointLight(0xff2f8f, 30, 18, 2);
casinoLight1.position.set(-13, C_FLOOR + 3.2, 2);
scene.add(casinoLight1);
const casinoLight2 = new THREE.PointLight(0x2fd8ff, 30, 18, 2);
casinoLight2.position.set(-16, C_FLOOR + 3.2, -6);
scene.add(casinoLight2);
// 天井のネオンリング
for (let i = 0; i < 3; i++) {
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.05, 8, 24), mat.neonPink);
  ring.rotation.x = Math.PI / 2;
  ring.position.set(-17 + i * 3, C_FLOOR + 3.6, 0);
  scene.add(ring);
}

addText('CASINO', 1.2, '#ff8fd0', A.x, 11.8, 8.1);

// 屋上A(装飾のみ) — 7階建ての屋上
box(A.w, 0.2, A.d, mat.rooftopFloor, A.x, A_TOP, A.z);
// パラペット
box(A.w, 0.8, 0.2, mat.buildingA, A.x, A_TOP + 0.4, 7.5);
box(A.w, 0.8, 0.2, mat.buildingA, A.x, A_TOP + 0.4, -7.5);
box(0.2, 0.8, A.d, mat.buildingA, -17.5, A_TOP + 0.4, A.z);
box(0.2, 0.8, A.d, mat.buildingA, -8.5, A_TOP + 0.4, A.z);
// 給水塔
const tank = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 2.2, 16), new THREE.MeshStandardMaterial({ color: 0x556070, roughness: 0.8 }));
tank.position.set(-16, A_TOP + 1.2, -6);
tank.castShadow = true;
scene.add(tank);
for (const [dx, dz] of [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]]) {
  box(0.15, 1.2, 0.15, mat.metal, -16 + dx, A_TOP + 0.6, -6 + dz);
}
// 室外機
for (let i = 0; i < 3; i++) {
  box(1.2, 0.8, 0.6, new THREE.MeshStandardMaterial({ color: 0x4a5568, roughness: 0.7 }), -17 + i * 1.4, A_TOP + 0.5, 6);
}
addText('ROOF (装飾)', 0.9, '#8b96bd', A.x, A_TOP + 2.2, 8);

// ===================== ビルB(コンビニ + 屋上) =====================
// ビルB: x=2..12, z=-10..10
const B = { x: 13, z: 0, w: 9, d: 15 };

// 1F コンビニ — 内装は convenience-interior.js で作り込む
// 2F床のみここで作る
box(B.w, 0.1, B.d, mat.dummy, B.x, 4.0, B.z);
const convGroup = new THREE.Group();
scene.add(convGroup);
window.buildConvenienceInterior(THREE, convGroup, addText);

// ビルB外観: 10階建て(1F=コンビニ, 2〜9F=オフィス, 10F=屋上)
// 2F〜9Fを中空の外壁で作る(階段が通れるように)
for (let f = 0; f < 8; f++) {
  const y0 = 4.0 + f * 3.0;
  buildingShell(B, y0, y0 + 3.0, facadeMat, officeWin, { slab: true });
}

// 屋上B(プレイヤー可) — 10階建ての屋上(29m)
const B_TOP = 29.0;
const roofBY = B_TOP;
box(B.w, 0.2, B.d, mat.rooftopFloor, B.x, B_TOP, B.z);
// 手すり
function railing(x, z, w, d) {
  const h = 1.1;
  const base = B_TOP + 0.1;
  box(w, 0.08, d, mat.metal, x, base + h, z);
  box(w, 0.08, d, mat.metal, x, base + h * 0.5, z);
  // 支柱
  const count = Math.max(2, Math.floor(Math.max(w, d) / 2));
  for (let i = 0; i <= count; i++) {
    if (w > d) box(0.06, h, 0.06, mat.metal, x - w / 2 + (w * i) / count, base + h / 2, z);
    else box(0.06, h, 0.06, mat.metal, x, base + h / 2, z - d / 2 + (d * i) / count);
  }
}
railing(B.x, 7.4, B.w, 0.1);
railing(B.x, -7.4, B.w, 0.1);
railing(17.4, 0, 0.1, B.d);
railing(8.6, 0, 0.1, B.d);

// ベンチ
function bench(x, z) {
  box(2, 0.1, 0.6, mat.wood, x, B_TOP + 0.6, z);
  box(0.1, 0.4, 0.5, mat.metal, x - 0.85, B_TOP + 0.35, z);
  box(0.1, 0.4, 0.5, mat.metal, x + 0.85, B_TOP + 0.35, z);
}
bench(B.x, 8.6);
bench(B.x + 2, -8.6);

// 屋上の植栽(植木鉢 + 葉)
function roofPlant(x, z, baseY) {
  const potMat = new THREE.MeshStandardMaterial({ color: 0x8a5232, roughness: 0.85 });
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.45, 16), potMat);
  pot.position.set(x, baseY + 0.22, z);
  pot.castShadow = true;
  scene.add(pot);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.045, 1.1, 8), new THREE.MeshStandardMaterial({ color: 0x4a3620, roughness: 0.95 }));
  trunk.position.set(x, baseY + 0.95, z);
  scene.add(trunk);
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x2f5a33, roughness: 0.8, side: THREE.DoubleSide });
  for (let i = 0; i < 22; i++) {
    const leaf = new THREE.Mesh(new THREE.PlaneGeometry(0.12 + Math.random() * 0.08, 0.28 + Math.random() * 0.14), leafMat);
    const th = Math.random() * Math.PI * 2;
    const ph = Math.acos(1 - Math.random() * 1.4);
    const r = 0.15 + Math.random() * 0.5;
    const px = x + Math.sin(ph) * Math.cos(th) * r;
    const py = baseY + 1.5 + Math.cos(ph) * r;
    const pz = z + Math.sin(ph) * Math.sin(th) * r;
    leaf.position.set(px, py, pz);
    leaf.lookAt(px + Math.cos(th), py - 0.3, pz + Math.sin(th));
    scene.add(leaf);
  }
}
roofPlant(B.x - 1, 8, B_TOP + 0.1);
roofPlant(B.x + 2, -8, B_TOP + 0.1);
roofPlant(B.x - 2, -8, B_TOP + 0.1);

// 屋上の照明(暖色のストリングライト)
const roofLights = [[B.x - 3, B_TOP + 1.3, 6], [B.x + 3, B_TOP + 1.3, 6], [B.x, B_TOP + 1.3, -6]];
roofLights.forEach(([x, y, z]) => {
  const l = new THREE.PointLight(0xffd9a0, 14, 12, 2);
  l.position.set(x, y, z);
  scene.add(l);
});
addText('ROOFTOP VIEW (10F)', 1.0, '#bcd8ff', B.x, B_TOP + 2.5, 5);

// ===================== エレベーター(カフェ 1F → カジノ 3F) =====================
// カフェ右奥(x=-10.3, z=-8.6)に設置。操作パネルに近づくと3Fへ移動する
// エレベーター: ビルの外側(街路沿い)に専用シャフトとして独立配置(カフェ/カウンターと分離)
const ELEV_A = { x: -10.6, z: 6.6, w: 1.7, d: 1.7, y1: 0.05, y3: 7.05 };
box(ELEV_A.w, 0.06, ELEV_A.d, mat.metal, ELEV_A.x, 0.03, ELEV_A.z);
// かご(内壁)
box(0.08, 2.8, ELEV_A.d, mat.metal, ELEV_A.x - ELEV_A.w / 2, 1.4, ELEV_A.z);
box(0.08, 2.8, ELEV_A.d, mat.metal, ELEV_A.x + ELEV_A.w / 2, 1.4, ELEV_A.z);
box(ELEV_A.w, 2.8, 0.08, mat.metal, ELEV_A.x, 1.4, ELEV_A.z - ELEV_A.d / 2);
box(ELEV_A.w, 0.1, ELEV_A.d, mat.metal, ELEV_A.x, 2.85, ELEV_A.z);
// 扉(開いた状態)
box(0.06, 2.5, 0.85, new THREE.MeshStandardMaterial({ color: 0x9fd4ff, emissive: 0x9fd4ff, emissiveIntensity: 0.4, transparent: true, opacity: 0.7 }), ELEV_A.x - 0.46, 1.25, ELEV_A.z + ELEV_A.d / 2);
box(0.06, 2.5, 0.85, new THREE.MeshStandardMaterial({ color: 0x9fd4ff, emissive: 0x9fd4ff, emissiveIntensity: 0.4, transparent: true, opacity: 0.7 }), ELEV_A.x + 0.46, 1.25, ELEV_A.z + ELEV_A.d / 2);
// かご内の灯り
const elevLight1 = new THREE.PointLight(0xbfe0ff, 8, 5, 2);
elevLight1.position.set(ELEV_A.x, 2.6, ELEV_A.z);
scene.add(elevLight1);
// 3Fのかご(同じ位置)
box(ELEV_A.w, 0.06, ELEV_A.d, mat.metal, ELEV_A.x, 7.08, ELEV_A.z);
box(ELEV_A.w, 0.1, ELEV_A.d, mat.metal, ELEV_A.x, 9.9, ELEV_A.z);
const elevLight3 = new THREE.PointLight(0xbfe0ff, 8, 5, 2);
elevLight3.position.set(ELEV_A.x, 9.6, ELEV_A.z);
scene.add(elevLight3);
// 操作パネル(1F: カジノへ / 3F: カフェへ)
function panel(x, y, z, label, color) {
  box(0.5, 0.9, 0.08, new THREE.MeshStandardMaterial({ color: 0x111827, emissive: 0x111827, emissiveIntensity: 0.2 }), x, y, z);
  box(0.16, 0.16, 0.04, new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 2 }), x, y + 0.22, z + 0.06);
  addText(label, 0.32, '#ffcf5c', x, y + 0.62, z + 0.1);
}
panel(ELEV_A.x - 1.25, 1.3, ELEV_A.z + 0.95, '▲ 3F カジノ', 0xff8fd0);
panel(ELEV_A.x - 1.25, 8.3, ELEV_A.z + 0.95, '▼ 1F カフェ', 0xffd9a0);
addText('ELEVATOR', 0.6, '#9fd4ff', ELEV_A.x, 3.3, ELEV_A.z + 1.1);

// ===================== 階段(コンビニ 1F → 屋上 11.2m) =====================
// ビルB内の西側をジグザグに上る
// ビルB内の西側(コンビニ奥)にジグザグ階段。外壁の内側に収める
const STAIR = { x: 10.4, z: 8.2, w: 1.2, rise: 0.28, run: 0.45 };
const STAIR_TOP = 29.0;
const stairSteps = Math.ceil((STAIR_TOP - 0.1) / STAIR.rise);
let sx = STAIR.x, sz = STAIR.z, dir = 1;
for (let i = 0; i < stairSteps; i++) {
  const y = 0.1 + i * STAIR.rise;
  box(STAIR.w, 0.12, STAIR.run, mat.metal, sx, y, sz);
  sz += dir * STAIR.run;
  // ジグザグ: 7段ごとに折り返す(建物内の z=-8..9 に収める)
  if (i % 7 === 6) { dir *= -1; sx += (dir > 0 ? -STAIR.w : STAIR.w); }
}
addText('↑ 屋上へ', 0.6, '#ffcf5c', STAIR.x + 0.9, 1.8, STAIR.z - 0.6);

// ===================== 遠景ビル群 =====================
function distantBuilding(x, z, w, h, d) {
  const m = new THREE.MeshStandardMaterial({ color: 0x121833, roughness: 0.9 });
  const b = box(w, h, d, m, x, h / 2, z, { cast: false });
  // 窓テクスチャの板を貼る(共有マテリアルで軽量化)
  const faceMat = sharedWindowMat;
  // 前面
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), faceMat);
  face.position.set(x, h / 2, z + d / 2 + 0.01);
  scene.add(face);
  // 航空障害灯
  const light = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), new THREE.MeshStandardMaterial({ color: 0xff3a3a, emissive: 0xff3a3a, emissiveIntensity: 3 }));
  light.position.set(x, h + 0.2, z + d / 2);
  scene.add(light);
  return light;
}

const blinkers = [];
const distBuildings = [
  [-48, -30, 8, 60, 8], [-32, -34, 6, 78, 6], [-16, -32, 10, 70, 8],
  [5, -35, 7, 85, 7], [22, -30, 9, 62, 9], [42, -34, 6, 72, 6],
  [0, -45, 12, 95, 10],
];
distBuildings.forEach(([x, z, w, h, d]) => {
  blinkers.push(distantBuilding(x, z, w, h, d));
});

// 遠景のネオン看板(簡易)
function neonSign(x, y, z, color, w, h) {
  const m = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 1.8 });
  box(w, h, 0.2, m, x, y, z, { cast: false });
}
neonSign(-16, 30, -26.5, 0xff4fa0, 3, 6);
neonSign(5, 40, -31.5, 0x4fe8ff, 2.5, 5);
neonSign(22, 26, -25.5, 0xffcf5c, 4, 3);

// ===================== 制御: モード切替 =====================
const mode = { type: 'none' };

// OrbitControls(全体を見る)
const orbit = new OrbitControls(camera, canvas);
orbit.target.set(0, 8, 0);
orbit.enableDamping = true;
orbit.dampingFactor = 0.08;
orbit.maxPolarAngle = Math.PI * 0.49;
orbit.minDistance = 15;
orbit.maxDistance = 90;
orbit.enabled = false;

// PointerLockControls(歩いて見る / PC用)
const pointer = new PointerLockControls(camera, canvas);
pointer.enabled = false;

// 歩行状態
const walk = {
  velocity: new THREE.Vector3(),
  direction: new THREE.Vector3(),
  speed: 3.5,
  keys: {},
};

// 仮想スティック
const joystick = {
  active: false,
  touchId: null,
  dx: 0,
  dy: 0,
  base: document.getElementById('joystick-base'),
  knob: document.getElementById('joystick-knob'),
};

// 現在の位置ラベル
function updateLocation() {
  const p = camera.position;
  const el = document.getElementById('location');
  let label = '街路';
  // ビルA内
  if (p.x > -19 && p.x < -9 && p.z > -10 && p.z < 10) {
    if (p.y < 4) label = 'カフェ (1F)';
    else if (p.y < 7) label = 'ビルA 2F';
    else if (p.y < 11) label = 'カジノ (3F)';
    else label = 'ビルA 屋上(装飾)';
  } else if (p.x > 9 && p.x < 19 && p.z > -10 && p.z < 10) {
    if (p.y < 4) label = 'コンビニ (1F)';
    else if (p.y < 28.5) label = '階段(ビルB)';
    else label = '屋上 (夜景)';
  }
  el.textContent = label;
}

// ===================== イベント =====================
function startWalk(opts = {}) {
  const { lockPointer = true, keepPosition = false } = opts;
  mode.type = 'walk';
  orbit.enabled = false;
  pointer.enabled = false;
  document.getElementById('start-screen').classList.add('hidden');
  document.getElementById('hud').classList.remove('hidden');
  document.getElementById('joystick').classList.remove('hidden');

  // 開始位置: 街路上(カフェ前)
  // カフェの入口前(街路)から始める
  if (!keepPosition) {
    camera.position.set(-13, 1.6, 7.5);
    camera.lookAt(-13, 2, 0);
  }
  walk.velocity.set(0, 0, 0);

  // PCならポインタロック(デバッグ撮影時は無効化できる)
  if (lockPointer && !isTouchDevice()) {
    pointer.enabled = true;
    pointer.lock();
  }
}

function startOrbit(opts = {}) {
  const { keepPosition = false } = opts;
  mode.type = 'orbit';
  orbit.enabled = true;
  pointer.enabled = false;
  document.getElementById('start-screen').classList.add('hidden');
  document.getElementById('hud').classList.remove('hidden');
  document.getElementById('joystick').classList.add('hidden');
  if (!keepPosition) {
    camera.position.set(52, 40, 60);
    orbit.target.set(0, 14, 0);
    orbit.update();
  }
}

function isTouchDevice() {
  return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
}

// ボタン登録(要素が無くてもエラーで全体が止まらないように)
const btnWalk = document.getElementById('btn-walk');
const btnOrbit = document.getElementById('btn-orbit');
if (btnWalk) btnWalk.addEventListener('click', startWalk);
if (btnOrbit) btnOrbit.addEventListener('click', startOrbit);

// VRボタン
if ('xr' in navigator) {
  navigator.xr.isSessionSupported('immersive-vr').then((supported) => {
    if (supported) {
      const vrBtn = VRButton.createButton(renderer);
      const wrap = document.getElementById('btn-vr');
      wrap.classList.remove('hidden');
      wrap.replaceWith(vrBtn);
      vrBtn.style.position = 'relative';
      vrBtn.style.margin = '0';
    }
  }).catch(() => {});
}

// キーボード(PC)
document.addEventListener('keydown', (e) => { walk.keys[e.code] = true; });
document.addEventListener('keyup', (e) => { walk.keys[e.code] = false; });

// マウスドラッグで視点(歩行モード・ポインタロックなし時)
let dragging = false;
let lastX = 0, lastY = 0;
let yaw = 0, pitch = 0;

canvas.addEventListener('pointerdown', (e) => {
  if (mode.type !== 'walk') return;
  if (pointer.enabled) return;
  dragging = true;
  lastX = e.clientX;
  lastY = e.clientY;
});
canvas.addEventListener('pointermove', (e) => {
  if (mode.type !== 'walk' || !dragging) return;
  const dx = e.clientX - lastX;
  const dy = e.clientY - lastY;
  lastX = e.clientX;
  lastY = e.clientY;
  yaw -= dx * 0.004;
  pitch -= dy * 0.004;
  pitch = Math.max(-Math.PI / 2 + 0.1, Math.min(Math.PI / 2 - 0.1, pitch));
  camera.rotation.set(pitch, yaw, 0, 'YXZ');
});
canvas.addEventListener('pointerup', () => { dragging = false; });

// 仮想スティック(タッチ)
const joystickArea = document.getElementById('joystick');
joystickArea.addEventListener('touchstart', (e) => {
  const t = e.changedTouches[0];
  joystick.active = true;
  joystick.touchId = t.identifier;
  joystick.base.style.left = t.clientX + 'px';
  joystick.base.style.top = t.clientY + 'px';
  joystick.base.style.display = 'flex';
  joystick.knob.style.transform = 'translate(0,0)';
}, { passive: true });

joystickArea.addEventListener('touchmove', (e) => {
  if (!joystick.active) return;
  for (const t of e.changedTouches) {
    if (t.identifier !== joystick.touchId) continue;
    const rect = joystick.base.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = t.clientX - cx;
    let dy = t.clientY - cy;
    const max = 45;
    const len = Math.hypot(dx, dy);
    if (len > max) { dx = dx / len * max; dy = dy / len * max; }
    joystick.dx = dx / max;
    joystick.dy = dy / max;
    joystick.knob.style.transform = `translate(${dx}px, ${dy}px)`;
  }
}, { passive: true });

joystickArea.addEventListener('touchend', (e) => {
  for (const t of e.changedTouches) {
    if (t.identifier !== joystick.touchId) continue;
    joystick.active = false;
    joystick.dx = 0;
    joystick.dy = 0;
    joystick.base.style.display = 'none';
  }
}, { passive: true });

// ===================== アニメーション =====================
// ローディングを解除(起動画面は操作可能な状態で表示される)
document.getElementById('loading').classList.add('hidden');

const clock = new THREE.Clock();
const forward = new THREE.Vector3();
const right = new THREE.Vector3();

// ===== 高さ判定のヘルパー =====
// ビルA(カフェ1F / カジノ3F)
const BLD_A = { x0: -16.75, x1: -9.25, z0: -5.0, z1: 5.0 };
// ビルB(コンビニ1F / 屋上)
const BLD_B = { x0: 8.5, x1: 17.5, z0: -7.5, z1: 7.5 };
// 屋上Bの床
const ROOF_B_Y = 29.0;
// エレベーターの操作パネル位置(近づくと3Fへ)
// エレベーターの呼び出しパネル(カフェ右壁の外、街路側に設置)
const ELEV_PANEL_1F = { x: ELEV_A.x + 1.15, z: ELEV_A.z };
const ELEV_PANEL_3F = { x: ELEV_A.x + 1.15, z: ELEV_A.z };
const ELEV_USE_RADIUS = 1.6;

function inBuilding(b, p) {
  return p.x > b.x0 && p.x < b.x1 && p.z > b.z0 && p.z < b.z1;
}

// カフェの入口(前面 z=+5 の中央付近)を通れるようにする判定
const CAFE_DOOR = { x0: -13.6, x1: -12.4, z: 5.0, halfW: 0.7 };
function atCafeDoor(p) {
  return Math.abs(p.x - (-13.0)) < 0.75 && p.z > 4.2 && p.z < 5.6;
}

// 今いる高さに応じて「足場の高さ」を返す
function floorHeightAt(p) {
  // ビルA
  if (inBuilding(BLD_A, p)) {
    if (p.y > 6.5) return 7.05;  // カジノ 3F
    if (p.y > 3.5) return 4.05;  // 2F(ダミー床)
    return 0.05;                 // カフェ 1F
  }
  // ビルB
  if (inBuilding(BLD_B, p)) {
    if (p.y > 27.5) return ROOF_B_Y; // 屋上(10F)
    if (p.y > 3.5) return 4.05;      // 2F以降は階段(ランプで上書き)
    return 0.05;                     // コンビニ 1F
  }
  // 街路
  return 0.05;
}

// 階段(コンビニ1F → 屋上)の範囲にいるか
function stairRampHeight(p) {
  // 階段はビルB内の西側(1F〜屋上まで全高)なので、ビルB内ならどこでも段の高さを返す
  if (!inBuilding(BLD_B, p)) return null;
  let best = null;
  let bestD = Infinity;
  let sx2 = STAIR.x, sz2 = STAIR.z, dir2 = 1;
  for (let i = 0; i < stairSteps; i++) {
    const y = 0.1 + i * STAIR.rise;
    const d = Math.hypot(p.x - sx2, p.z - sz2);
    if (d < bestD) { bestD = d; best = y; }
    sz2 += dir2 * STAIR.run;
    if (i % 7 === 6) { dir2 *= -1; sx2 += (dir2 > 0 ? -STAIR.w : STAIR.w); }
  }
  if (bestD > 3.0) return null;
  return best;
}

let elevatorCooldown = 0;

function useElevator(fromY) {
  if (fromY < 3.5) {
    // 1F → 3F
    camera.position.set(ELEV_A.x, ELEV_A.y3 + 1.6, ELEV_A.z + 1.4);
  } else {
    // 3F → 1F
    camera.position.set(ELEV_A.x, ELEV_A.y1 + 1.6, ELEV_A.z + 1.4);
  }
  elevatorCooldown = 1.2;
}

function updateWalk(dt) {
  // キーボード
  let kx = 0, kz = 0;
  if (walk.keys['KeyW'] || walk.keys['ArrowUp']) kz += 1;
  if (walk.keys['KeyS'] || walk.keys['ArrowDown']) kz -= 1;
  if (walk.keys['KeyA'] || walk.keys['ArrowLeft']) kx -= 1;
  if (walk.keys['KeyD'] || walk.keys['ArrowRight']) kx += 1;

  // ジョイスティック
  const jx = joystick.dx;
  const jz = -joystick.dy;

  // 前方・右方向(水平)
  camera.getWorldDirection(forward);
  forward.y = 0;
  forward.normalize();
  right.crossVectors(forward, camera.up).normalize();

  const moveX = kx + jx;
  const moveZ = kz + jz;

  const move = new THREE.Vector3();
  move.addScaledVector(forward, moveZ);
  move.addScaledVector(right, moveX);
  if (move.lengthSq() > 1) move.normalize();

  walk.velocity.lerp(move.multiplyScalar(walk.speed), 1 - Math.exp(-10 * dt));
  camera.position.addScaledVector(walk.velocity, dt);

  const p = camera.position;

  // エレベーターの操作パネルに近づいたら移動
  if (elevatorCooldown > 0) elevatorCooldown -= dt;
  if (elevatorCooldown <= 0) {
    const d1 = Math.hypot(p.x - ELEV_PANEL_1F.x, p.z - ELEV_PANEL_1F.z);
    if (d1 < ELEV_USE_RADIUS && p.y < 4) {
      useElevator(p.y);
    } else {
      const d3 = Math.hypot(p.x - ELEV_PANEL_3F.x, p.z - ELEV_PANEL_3F.z);
      if (d3 < ELEV_USE_RADIUS && p.y > 5) {
        useElevator(p.y);
      }
    }
  }

  // 階段のランプ(ビルB)を優先
  let floor = floorHeightAt(p);
  const ramp = stairRampHeight(p);
  if (ramp !== null) {
    // 階段の段の高さを足場として扱う
    floor = Math.max(floor, ramp + 0.06);
  }

  // 歩行の高さ
  const eye = 1.6;
  const targetY = floor + eye;
  p.y += (targetY - p.y) * Math.min(1, 8 * dt);

  // ワールド境界(建物内は室内の壁で制限)
  if (inBuilding(BLD_A, p)) {
    p.x = Math.max(BLD_A.x0 + 0.4, Math.min(BLD_A.x1 - 0.4, p.x));
    // 入口付近(ドア)は z 方向に抜けられる
    if (atCafeDoor(p)) {
      p.z = Math.min(BLD_A.z1 + 1.2, p.z);
    } else {
      p.z = Math.max(BLD_A.z0 + 0.4, Math.min(BLD_A.z1 - 0.4, p.z));
    }
  } else if (inBuilding(BLD_B, p)) {
    p.x = Math.max(BLD_B.x0 + 0.4, Math.min(BLD_B.x1 - 0.4, p.x));
    p.z = Math.max(BLD_B.z0 + 0.4, Math.min(BLD_B.z1 - 0.4, p.z));
  } else {
    // 街路(カフェ・コンビニの前まで)
    p.x = Math.max(-11.5, Math.min(11.5, p.x));
    p.z = Math.max(-8, Math.min(8, p.z));
  }
}

function animate() {
  const dt = Math.min(clock.getDelta(), 0.05);

  if (mode.type === 'walk') updateWalk(dt);
  if (mode.type === 'orbit') orbit.update();

  // 航空障害灯の点滅
  const t = performance.now() * 0.001;
  const on = (Math.cos(t * 2.0) + 1) * 0.5;
  blinkers.forEach((b) => {
    if (b && b.material) {
      b.material.emissiveIntensity = 0.3 + on * 3;
    }
  });

  if (mode.type === 'walk') updateLocation();

  // カフェ内装は常に表示(外から歩いているときも見えるように)
  cafeGroup.visible = true;

  renderer.render(scene, camera);
}

// 初期表示(オービットでプレビュー)
camera.position.set(52, 40, 60);
orbit.target.set(0, 14, 0);
orbit.update();

// ===================== デバッグ: URLパラメータでカメラを指定 =====================
// レンダリング確認・スクリーンショット撮影用。
// 例:
//   ?mode=orbit&pos=52,40,60&look=0,14,0
//   ?mode=walk&pos=-13,1.65,0&look=-13,1.6,-5
//   ?mode=walk&pos=13,1.65,0&look=13,1.6,-7&fov=75
//   ?mode=walk&pos=-13,8.65,4&look=-13,8.6,-5&hud=0
(function applyDebugCameraParams() {
  const q = new URLSearchParams(location.search);
  const readVec3 = (key) => {
    const raw = q.get(key);
    if (!raw) return null;
    const v = raw.split(',').map(Number);
    return v.length === 3 && v.every(Number.isFinite) ? v : null;
  };
  const pos = readVec3('pos');
  const look = readVec3('look');
  const fovRaw = q.get('fov');
  const fov = fovRaw !== null && fovRaw !== '' ? Number(fovRaw) : NaN;
  const m = q.get('mode');
  const hideHud = q.get('hud') === '0';

  // パラメータが無ければ通常起動
  if (!pos && !look && !m && !Number.isFinite(fov)) return;

  if (Number.isFinite(fov) && fov >= 10 && fov <= 120) {
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }

  if (m === 'walk') {
    startWalk({ lockPointer: false, keepPosition: true });
  } else if (m === 'orbit') {
    startOrbit({ keepPosition: true });
  }

  if (pos) camera.position.set(pos[0], pos[1], pos[2]);
  if (look) {
    if (mode.type === 'orbit') {
      orbit.target.set(look[0], look[1], look[2]);
      orbit.update();
    } else {
      camera.lookAt(look[0], look[1], look[2]);
    }
  }
  if (hideHud) {
    document.getElementById('hud').classList.add('hidden');
    document.getElementById('joystick').classList.add('hidden');
  }

  window.__debugCamera = { mode: m || mode.type, pos, look, fov: Number.isFinite(fov) ? fov : null };
})();

renderer.setAnimationLoop(animate);

window.__worldLoaded = true;

// リサイズ
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});


