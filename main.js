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
const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
renderer.xr.enabled = true;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b1026);
scene.fog = new THREE.FogExp2(0x0b1026, 0.006);

const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 2000);
camera.position.set(0, 1.6, 20);

// ===================== ライティング =====================
const hemi = new THREE.HemisphereLight(0x8ea4ff, 0x1a1a2a, 0.55);
scene.add(hemi);

const moon = new THREE.DirectionalLight(0xaac4ff, 0.7);
moon.position.set(-30, 60, -20);
moon.castShadow = true;
moon.shadow.mapSize.set(2048, 2048);
moon.shadow.camera.left = -60;
moon.shadow.camera.right = 60;
moon.shadow.camera.top = 60;
moon.shadow.camera.bottom = -60;
moon.shadow.camera.far = 200;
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
const road = box(18, 0.02, 80, mat.road, 0, 0.01, 0);
road.receiveShadow = true;

// 歩道
box(3, 0.12, 80, mat.sidewalk, -7.5, 0.06, 0);
box(3, 0.12, 80, mat.sidewalk, 7.5, 0.06, 0);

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
[-28, -14, 0, 14, 28].forEach((z) => { streetLamp(-8.6, z); });

// 自販機
function vendingMachine(x, z, color) {
  box(1.0, 1.9, 0.7, new THREE.MeshStandardMaterial({ color: 0x2a2e40, roughness: 0.6 }), x, 0.95, z);
  const front = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.9 });
  box(0.9, 1.5, 0.02, front, x, 1.05, z + 0.36);
}
vendingMachine(-8.9, 6, 0xff5a5a);
vendingMachine(-8.9, 7.2, 0x5aa8ff);

// ===================== ビルA(カフェ + カジノ) =====================
// ビルA: x=-19..-9, z=-10..10
const A = { x: -14, z: 0, w: 10, d: 20 };
const floorH = 4; // 1F天井高

// 1F カフェ
const cafeY = 2;
// 外壁(前面 z=10 側が開口)
box(A.w, 0.1, A.d, mat.cafeFloor, A.x, 0.05, A.z);
box(A.w, 0.1, A.d, mat.dummy, A.x, 4.0, A.z); // 2F床

// 壁: 奥(z=-10), 左(x=-19), 右(x=-9) は一部ガラス
box(A.w, 4, 0.2, mat.cafeWall, A.x, 2, -10);
box(0.2, 4, A.d, mat.cafeWall, -19, 2, A.z);
// 前面(z=10): ガラス張り
box(A.w, 4, 0.1, mat.glass, A.x, 2, 10, { cast: false });
// 右側(x=-2)の一部ガラス
box(0.1, 2.6, 6, mat.glass, -9, 1.3, 2, { cast: false });

// カウンター
box(7, 1.05, 0.8, mat.wood, A.x, 0.55, -7.5);
box(7, 0.12, 0.9, mat.cafeWarm, A.x, 1.15, -7.5);

// テーブル席
function cafeTable(x, z) {
  box(1.0, 0.08, 1.0, mat.wood, x, 0.75, z);
  box(0.12, 0.75, 0.12, mat.metal, x, 0.38, z);
  for (const [dx, dz] of [[-0.7, 0], [0.7, 0], [0, -0.7], [0, 0.7]]) {
    box(0.45, 0.06, 0.45, mat.wood, x + dx, 0.45, z + dz);
    box(0.08, 0.45, 0.08, mat.metal, x + dx, 0.22, z + dz);
  }
}
cafeTable(-10, 4);
cafeTable(-6.5, 6.5);
cafeTable(-3.6, 4);

// ソファ
box(2.2, 0.5, 0.9, new THREE.MeshStandardMaterial({ color: 0x6b4a8a, roughness: 0.9 }), -10, 0.25, -3);
box(2.2, 0.7, 0.2, new THREE.MeshStandardMaterial({ color: 0x6b4a8a, roughness: 0.9 }), -10, 0.85, -3.4);

// 共有ボード
box(3, 1.8, 0.08, new THREE.MeshStandardMaterial({ color: 0xf0f0e8, roughness: 0.9 }), -11.8, 1.6, 0, { rotY: Math.PI / 2 });

// 観葉植物
function plant(x, z, baseY = 0) {
  box(0.5, 0.4, 0.5, new THREE.MeshStandardMaterial({ color: 0x4a3424 }), x, baseY + 0.2, z);
  const leaves = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55, 0), mat.plant);
  leaves.position.set(x, baseY + 0.95, z);
  leaves.castShadow = true;
  scene.add(leaves);
}
plant(-11.2, 8.6);
plant(-2.8, -9);
plant(-2.8, 9);

// 店内照明
const cafeLights = [
  [-17, 3.5, -6], [-13.5, 3.5, 6], [-11, 3.5, 0],
];
cafeLights.forEach(([x, y, z]) => {
  const l = new THREE.PointLight(0xffb060, 22, 14, 2);
  l.position.set(x, y, z);
  scene.add(l);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), mat.cafeWarm);
  bulb.position.set(x, y, z);
  scene.add(bulb);
});

// カフェ看板
addText('CAFE', 1.4, '#ffd9a0', A.x, 4.6, 10.6);

// ビルA外観: 7階建て(1F=カフェ, 2F=ダミー, 3F=カジノ, 4〜7F=オフィス)
const winMat = new THREE.MeshStandardMaterial({ color: 0x1a2038, emissive: 0x2a3560, emissiveIntensity: 0.4 });
const officeMat = new THREE.MeshStandardMaterial({ color: 0x151a2e, roughness: 0.85 });
const officeWin = new THREE.MeshStandardMaterial({ color: 0x223052, emissive: 0xffd77a, emissiveIntensity: 0.25, roughness: 0.4 });
function buildingFloors(b, floors) {
  // floors: [{y0, y1, mat}] 各階の外壁
  floors.forEach((f) => {
    const h = f.y1 - f.y0;
    box(b.w, h, b.d, f.mat, b.x, (f.y0 + f.y1) / 2, b.z, { cast: false });
  });
}
// 4〜7F オフィス(3m刻み)
const A_FLOORS = [
  { y0: 4.0, y1: 7.0, mat: officeMat },
  { y0: 7.0, y1: 10.0, mat: officeMat },   // 3Fカジノは内装で別途
  { y0: 11.0, y1: 14.0, mat: officeMat },
  { y0: 14.0, y1: 17.0, mat: officeMat },
  { y0: 17.0, y1: 20.0, mat: officeMat },
  { y0: 20.0, y1: 23.0, mat: officeMat },
];
buildingFloors(A, A_FLOORS);
// 窓の帯(4〜7F)
for (let i = 0; i < 6; i++) {
  const y = 12.6 + i * 3;
  box(A.w * 0.86, 1.3, 0.06, officeWin, A.x, y, 10.06, { cast: false });
  box(A.w * 0.86, 1.3, 0.06, officeWin, A.x, y, -10.06, { cast: false });
  box(0.06, 1.3, A.d * 0.86, officeWin, -19.06, y, A.z, { cast: false });
  box(0.06, 1.3, A.d * 0.86, officeWin, -8.94, y, A.z, { cast: false });
}
// 屋上は23mへ
const A_TOP = 23.0;

// 3F カジノ: y=7..11
const casinoY = 9;
box(A.w, 0.1, A.d, mat.casinoFloor, A.x, 7.05, A.z);
box(A.w, 0.1, A.d, mat.casinoFloor, A.x, 11, A.z);

box(A.w, 4, 0.2, mat.casinoWall, A.x, 9, -10);
box(0.2, 4, A.d, mat.casinoWall, -19, 9, A.z);
box(0.2, 4, A.d, mat.casinoWall, -9, 9, A.z);
// 前面は大きな窓(街が見える)
box(A.w, 4, 0.1, mat.glass, A.x, 9, 10, { cast: false });
// 窓枠
box(A.w, 0.15, 0.2, mat.neonGold, A.x, 11.05, 10.1);
box(A.w, 0.15, 0.2, mat.neonGold, A.x, 6.95, 10.1);

// カジノ内装: ルーレットテーブル
function casinoTable(x, z) {
  const table = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.12, 24), new THREE.MeshStandardMaterial({ color: 0x0d3b2e, roughness: 0.5 }));
  table.position.set(x, 0.95 + 7, z);
  table.castShadow = true;
  scene.add(table);
  box(0.3, 0.95, 0.3, mat.metal, x, 0.47 + 7, z);
  // 縁
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.06, 8, 24), mat.neonGold);
  rim.rotation.x = Math.PI / 2;
  rim.position.set(x, 1.01 + 7, z);
  scene.add(rim);
}
casinoTable(-9, 4);
casinoTable(-5, 4);
casinoTable(-7, -4);

// スロットマシン列(奥壁)
for (let i = 0; i < 5; i++) {
  const x = -11 + i * 1.9;
  box(1.0, 1.7, 0.7, new THREE.MeshStandardMaterial({ color: 0x1a1030, roughness: 0.5, metalness: 0.4 }), x, 7.9, -9.4);
  box(0.8, 0.5, 0.02, mat.neonCyan, x, 8.3, -9.02);
  box(0.6, 0.3, 0.02, mat.neonPink, x, 7.8, -9.02);
}
// バーカウンター
box(5, 1.1, 0.9, new THREE.MeshStandardMaterial({ color: 0x120a1e, roughness: 0.4, metalness: 0.5 }), -9, 7.6, 8);
box(5, 0.1, 1.0, mat.neonPink, -9, 8.2, 8);
// ラウンジソファ
box(2.5, 0.5, 0.9, new THREE.MeshStandardMaterial({ color: 0x4a1f3a, roughness: 0.8 }), -4, 7.3, 6);

// カジノ照明(ネオン)
const casinoLight1 = new THREE.PointLight(0xff2f8f, 30, 18, 2);
casinoLight1.position.set(-13, 10, 2);
scene.add(casinoLight1);
const casinoLight2 = new THREE.PointLight(0x2fd8ff, 30, 18, 2);
casinoLight2.position.set(-16, 10, -6);
scene.add(casinoLight2);
// 天井のネオンリング
for (let i = 0; i < 3; i++) {
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.05, 8, 24), mat.neonPink);
  ring.rotation.x = Math.PI / 2;
  ring.position.set(-17 + i * 3, 10.8, 0);
  scene.add(ring);
}

addText('CASINO', 1.2, '#ff8fd0', A.x, 11.8, 10.6);

// 屋上A(装飾のみ) — 7階建ての屋上
box(A.w, 0.2, A.d, mat.rooftopFloor, A.x, A_TOP, A.z);
// パラペット
box(A.w, 0.8, 0.2, mat.buildingA, A.x, A_TOP + 0.4, 10);
box(A.w, 0.8, 0.2, mat.buildingA, A.x, A_TOP + 0.4, -10);
box(0.2, 0.8, A.d, mat.buildingA, -19, A_TOP + 0.4, A.z);
box(0.2, 0.8, A.d, mat.buildingA, -9, A_TOP + 0.4, A.z);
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
const B = { x: 14, z: 0, w: 10, d: 20 };

// 1F コンビニ
box(B.w, 0.1, B.d, mat.convFloor, B.x, 0.05, B.z);
box(B.w, 0.1, B.d, mat.dummy, B.x, 4.0, B.z);

box(B.w, 4, 0.2, mat.convWall, B.x, 2, -10);
box(0.2, 4, B.d, mat.convWall, 19, 2, B.z);
box(0.2, 4, B.d, mat.convWall, 9, 2, B.z);
// 前面(z=10)はガラス + 自動ドア
box(B.w, 4, 0.1, mat.glass, B.x, 2, 10, { cast: false });
// 自動ドア(中央)
box(2.0, 2.6, 0.08, new THREE.MeshStandardMaterial({ color: 0x9fd4ff, transparent: true, opacity: 0.3 }), B.x - 1, 1.3, 10.05, { cast: false });
box(2.0, 2.6, 0.08, new THREE.MeshStandardMaterial({ color: 0x9fd4ff, transparent: true, opacity: 0.3 }), B.x + 1, 1.3, 10.05, { cast: false });

// 棚
function shelf(x, z) {
  for (let i = 0; i < 4; i++) {
    box(0.8, 0.05, 6, mat.metal, x, 0.4 + i * 0.5, z);
    // 商品
    for (let j = 0; j < 8; j++) {
      const c = new THREE.Color().setHSL(Math.random(), 0.5, 0.55);
      box(0.15, 0.25, 0.15, new THREE.MeshStandardMaterial({ color: c }), x - 0.2 + Math.random() * 0.4, 0.55 + i * 0.5, z - 2.8 + j * 0.7);
    }
  }
}
shelf(11.5, 2);
shelf(14.5, 2);
shelf(17, 2);

// 冷蔵ケース
box(0.8, 2.2, 4, new THREE.MeshStandardMaterial({ color: 0x1b2a24, roughness: 0.4 }), 11, 1.1, -6);
box(0.05, 2.0, 3.8, new THREE.MeshStandardMaterial({ color: 0xd8ffe8, emissive: 0x9fffc8, emissiveIntensity: 0.8 }), 10.6, 1.1, -6);

// レジカウンター
box(3, 1.0, 0.8, mat.wood, 4.5, 0.5, 7.5);
box(3, 0.1, 0.9, mat.convLight, 4.5, 1.05, 7.5);

// 照明(蛍光灯)
const convLights = [[11.5, 3.6, 4], [16.5, 3.6, 4], [14, 3.6, -4]];
convLights.forEach(([x, y, z]) => {
  const l = new THREE.PointLight(0xd8ffe8, 18, 14, 2);
  l.position.set(x, y, z);
  scene.add(l);
  box(0.1, 0.05, 2.4, mat.convLight, x, y, z, { cast: false });
});

addText('CONVENIENCE', 1.0, '#a8f0c8', B.x, 4.6, 10.6);

// ビルB外観: 10階建て(1F=コンビニ, 2〜9F=オフィス, 10F=屋上)
// 2F〜3Fは屋上への階段用に中を空ける
box(B.w, 3, B.d, mat.dummy, B.x, 5.5, B.z, { cast: false });
// 4〜9F オフィス
const B_FLOORS = [
  { y0: 11.0, y1: 14.0 },
  { y0: 14.0, y1: 17.0 },
  { y0: 17.0, y1: 20.0 },
  { y0: 20.0, y1: 23.0 },
  { y0: 23.0, y1: 26.0 },
  { y0: 26.0, y1: 29.0 },
];
B_FLOORS.forEach((f) => {
  box(B.w, f.y1 - f.y0, B.d, officeMat, B.x, (f.y0 + f.y1) / 2, B.z, { cast: false });
});
// 窓の帯
for (let i = 0; i < 8; i++) {
  const y = 12.6 + i * 3;
  box(B.w * 0.86, 1.3, 0.06, officeWin, B.x, y, 10.06, { cast: false });
  box(B.w * 0.86, 1.3, 0.06, officeWin, B.x, y, -10.06, { cast: false });
  box(0.06, 1.3, B.d * 0.86, officeWin, 19.06, y, B.z, { cast: false });
  box(0.06, 1.3, B.d * 0.86, officeWin, 8.94, y, B.z, { cast: false });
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
railing(B.x, 9.9, B.w, 0.1);
railing(B.x, -9.9, B.w, 0.1);
railing(18.9, 0, 0.1, B.d);
railing(9.1, 0, 0.1, B.d);

// ベンチ
function bench(x, z) {
  box(2, 0.1, 0.6, mat.wood, x, B_TOP + 0.6, z);
  box(0.1, 0.4, 0.5, mat.metal, x - 0.85, B_TOP + 0.35, z);
  box(0.1, 0.4, 0.5, mat.metal, x + 0.85, B_TOP + 0.35, z);
}
bench(B.x, 8.6);
bench(B.x + 2, -8.6);

// 屋上の植栽
plant(B.x - 1, 8, B_TOP + 0.1);
plant(B.x + 2, -8, B_TOP + 0.1);
plant(B.x - 2, -8, B_TOP + 0.1);

// 屋上の照明(暖色のストリングライト)
const roofLights = [[B.x - 3, B_TOP + 1.3, 6], [B.x + 3, B_TOP + 1.3, 6], [B.x, B_TOP + 1.3, -6]];
roofLights.forEach(([x, y, z]) => {
  const l = new THREE.PointLight(0xffd9a0, 14, 12, 2);
  l.position.set(x, y, z);
  scene.add(l);
});
addText('ROOFTOP VIEW (10F)', 1.0, '#bcd8ff', B.x, B_TOP + 2.5, 6);

// ===================== エレベーター(カフェ 1F → カジノ 3F) =====================
// 操作パネルの近くに立ってタップ/クリックすると3Fへ移動する
const ELEV_A = { x: -10.2, z: -8.4, w: 1.8, d: 1.8, y1: 0.05, y3: 7.05 };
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
const STAIR = { x: 10.1, z: 9.0, w: 1.4, rise: 0.28, run: 0.5 };
const STAIR_TOP = 29.0;
const stairSteps = Math.ceil((STAIR_TOP - 0.1) / STAIR.rise);
let sx = STAIR.x, sz = STAIR.z, dir = 1;
for (let i = 0; i < stairSteps; i++) {
  const y = 0.1 + i * STAIR.rise;
  box(STAIR.w, 0.12, STAIR.run, mat.metal, sx, y, sz);
  sz += dir * STAIR.run;
  // ジグザグ: 6段ごとに折り返す(3.0m の範囲で収める)
  if (i % 6 === 5) { dir *= -1; sx += (dir > 0 ? -STAIR.w : STAIR.w); }
}
addText('↑ 屋上へ', 0.6, '#ffcf5c', STAIR.x + 1.0, 1.8, STAIR.z + 0.4);

// ===================== 遠景ビル群 =====================
function distantBuilding(x, z, w, h, d) {
  const m = new THREE.MeshStandardMaterial({ color: 0x121833, roughness: 0.9 });
  const b = box(w, h, d, m, x, h / 2, z, { cast: false });
  // 窓テクスチャの板を貼る
  const tex = windowTex.clone();
  tex.needsUpdate = true;
  tex.repeat.set(w / 4, h / 8);
  const faceMat = new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0.6, roughness: 0.9 });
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
  [-58, -10, 8, 55, 10], [58, -12, 8, 66, 10],
  [-40, 20, 10, 48, 8], [40, 22, 10, 58, 8],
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
    else if (p.y < 28) label = '階段(ビルB)';
    else label = '屋上 (夜景)';
  }
  el.textContent = label;
}

// ===================== イベント =====================
function startWalk() {
  mode.type = 'walk';
  orbit.enabled = false;
  pointer.enabled = false;
  document.getElementById('start-screen').classList.add('hidden');
  document.getElementById('hud').classList.remove('hidden');
  document.getElementById('joystick').classList.remove('hidden');

  // 開始位置: 街路上(カフェ前)
  camera.position.set(0, 1.6, 18);
  camera.lookAt(0, 2, 0);
  walk.velocity.set(0, 0, 0);

  // PCならポインタロック
  if (!isTouchDevice()) {
    pointer.enabled = true;
    pointer.lock();
  }
}

function startOrbit() {
  mode.type = 'orbit';
  orbit.enabled = true;
  pointer.enabled = false;
  document.getElementById('start-screen').classList.add('hidden');
  document.getElementById('hud').classList.remove('hidden');
  document.getElementById('joystick').classList.add('hidden');
  camera.position.set(46, 34, 52);
  orbit.target.set(0, 12, 0);
  orbit.update();
}

function isTouchDevice() {
  return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
}

document.getElementById('btn-walk').addEventListener('click', startWalk);
document.getElementById('btn-orbit').addEventListener('click', startOrbit);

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
const clock = new THREE.Clock();
const forward = new THREE.Vector3();
const right = new THREE.Vector3();

// ===== 高さ判定のヘルパー =====
// ビルA(カフェ1F / カジノ3F)
const BLD_A = { x0: -19, x1: -9, z0: -10, z1: 10 };
// ビルB(コンビニ1F / 屋上)
const BLD_B = { x0: 9, x1: 19, z0: -10, z1: 10 };
// 屋上Bの床
const ROOF_B_Y = 29.0;
// エレベーターの操作パネル位置(近づくと3Fへ)
const ELEV_PANEL_1F = { x: ELEV_A.x - 1.25, z: ELEV_A.z + 0.95 };
const ELEV_PANEL_3F = { x: ELEV_A.x - 1.25, z: ELEV_A.z + 0.95 };
const ELEV_USE_RADIUS = 1.6;

function inBuilding(b, p) {
  return p.x > b.x0 && p.x < b.x1 && p.z > b.z0 && p.z < b.z1;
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
    if (p.y > 27.0) return ROOF_B_Y; // 屋上(10F)
    if (p.y > 3.5) return 4.05;      // 2F(ダミー床)
    return 0.05;                     // コンビニ 1F
  }
  // 街路
  return 0.05;
}

// 階段(コンビニ1F → 屋上)の範囲にいるか
function stairRampHeight(p) {
  const x0 = STAIR.x - STAIR.w / 2 - 0.5;
  const x1 = STAIR.x + STAIR.w * 3 + 0.5;
  if (p.x < x0 || p.x > x1) return null;
  if (p.z < STAIR.z - 3.4 || p.z > STAIR.z + 0.6) return null;
  // 段の並びに沿って高さを推定(簡易: ジグザグの各段の最寄り)
  let best = null;
  let bestD = Infinity;
  let sx2 = STAIR.x, sz2 = STAIR.z, dir2 = 1;
  for (let i = 0; i < stairSteps; i++) {
    const y = 0.1 + i * STAIR.rise;
    const d = Math.hypot(p.x - sx2, p.z - sz2);
    if (d < bestD) { bestD = d; best = y; }
    sz2 += dir2 * STAIR.run;
    if (i % 6 === 5) { dir2 *= -1; sx2 += (dir2 > 0 ? -STAIR.w : STAIR.w); }
  }
  if (bestD > 2.2) return null;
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
    // 階段上の高さ
    const stairY = Math.max(floor, ramp + 0.12);
    if (p.y > floor + 0.3) {
      const eye = 1.6;
      p.y += ((stairY + eye) - p.y) * Math.min(1, 12 * dt);
      return;
    }
  }

  // 歩行の高さ
  const eye = 1.6;
  const targetY = floor + eye;
  p.y += (targetY - p.y) * Math.min(1, 8 * dt);

  // ワールド境界(建物内は室内の壁で制限)
  if (inBuilding(BLD_A, p)) {
    p.x = Math.max(BLD_A.x0 + 0.4, Math.min(BLD_A.x1 - 0.4, p.x));
    p.z = Math.max(BLD_A.z0 + 0.4, Math.min(BLD_A.z1 - 0.4, p.z));
  } else if (inBuilding(BLD_B, p)) {
    p.x = Math.max(BLD_B.x0 + 0.4, Math.min(BLD_B.x1 - 0.4, p.x));
    p.z = Math.max(BLD_B.z0 + 0.4, Math.min(BLD_B.z1 - 0.4, p.z));
  } else {
    // 街路
    p.x = Math.max(-9.5, Math.min(9.5, p.x));
    p.z = Math.max(-11, Math.min(11, p.z));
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

  renderer.render(scene, camera);
}

renderer.setAnimationLoop(animate);

// リサイズ
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// 初期表示(オービットでプレビュー)
camera.position.set(46, 34, 52);
orbit.target.set(0, 12, 0);
orbit.update();
