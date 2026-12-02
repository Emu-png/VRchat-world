// ============================================================
// カフェ内装(作り込み版)
// 参考写真: 木の梁天井 + 長い木のカウンター + ペンダントライト
//          + 木材の壁 + 植物 + 革張りチェア + 石床
// ============================================================

window.buildCafeInterior = function buildCafeInterior(THREE, scene, addText) {
// ---------- テクスチャ生成 ----------
function makeWoodTexture(base, grain, plank = 0.5) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 512);
  // 木目
  for (let i = 0; i < 900; i++) {
    ctx.strokeStyle = grain;
    ctx.globalAlpha = 0.04 + Math.random() * 0.1;
    ctx.lineWidth = 0.5 + Math.random() * 2.2;
    const y = Math.random() * 512;
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= 512; x += 32) {
      ctx.lineTo(x, y + Math.sin(x * 0.02 + i) * (2 + Math.random() * 3));
    }
    ctx.stroke();
  }
  // 板の継ぎ目
  ctx.globalAlpha = 0.25;
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 1;
  const n = Math.round(512 * plank / 100);
  for (let i = 0; i <= n; i++) {
    const x = (i / n) * 512;
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 512); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function makeStoneTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#4a4a4a';
  ctx.fillRect(0, 0, 512, 512);
  // 石畳のブロック
  const cols = 4, rows = 4;
  const w = 512 / cols, h = 512 / rows;
  for (let r = 0; r < rows; r++) {
    for (let cc = 0; cc < cols; cc++) {
      const off = (r % 2) * (w / 2);
      const g = 60 + Math.random() * 30;
      ctx.fillStyle = `rgb(${g},${g},${g + 5})`;
      ctx.fillRect(cc * w + off + 2, r * h + 2, w - 4, h - 4);
      // ノイズ
      for (let k = 0; k < 40; k++) {
        ctx.fillStyle = `rgba(0,0,0,${Math.random() * 0.12})`;
        ctx.fillRect(cc * w + off + Math.random() * w, r * h + Math.random() * h, 2, 2);
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function makePlasterTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#d8d2c8';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3000; i++) {
    const g = 180 + Math.random() * 60;
    ctx.fillStyle = `rgba(${g},${g - 5},${g - 12},${Math.random() * 0.4})`;
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 2, 1 + Math.random() * 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

const woodDark = makeWoodTexture('#3a2517', '#1a0d06');
const woodMid = makeWoodTexture('#6b4a2e', '#3d2414');
const woodLight = makeWoodTexture('#b08858', '#6b4a2e');
const stoneTex = makeStoneTexture();
const plasterTex = makePlasterTexture();

function woodMat(tex, repeatX = 2, repeatY = 2, color = 0xffffff) {
  const t = tex.clone();
  t.needsUpdate = true;
  t.repeat.set(repeatX, repeatY);
  return new THREE.MeshStandardMaterial({ map: t, color, roughness: 0.72, metalness: 0.03 });
}

// ---------- カフェ用マテリアル ----------
const cafeMat = {
  floor: new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.85, metalness: 0.02 }),
  ceilingWood: woodMat(woodLight, 3, 3, 0xd8b98a),
  beam: woodMat(woodDark, 1, 4),
  wallWood: woodMat(woodMid, 2, 2, 0xc9a87a),
  plaster: new THREE.MeshStandardMaterial({ map: plasterTex, roughness: 0.95 }),
  counterTop: woodMat(woodMid, 3, 1, 0xb58a5a),
  counterBody: new THREE.MeshStandardMaterial({ color: 0x1a1410, roughness: 0.45, metalness: 0.2 }),
  counterBase: new THREE.MeshStandardMaterial({ color: 0x0e0c0a, roughness: 0.7 }),
  brass: new THREE.MeshStandardMaterial({ color: 0xc9a24a, roughness: 0.35, metalness: 0.9 }),
  copper: new THREE.MeshStandardMaterial({ color: 0xb87333, roughness: 0.4, metalness: 0.85 }),
  leather: new THREE.MeshStandardMaterial({ color: 0x6b4a2e, roughness: 0.6, metalness: 0.05 }),
  leatherDark: new THREE.MeshStandardMaterial({ color: 0x3a2418, roughness: 0.65 }),
  leatherRed: new THREE.MeshStandardMaterial({ color: 0x7a2a22, roughness: 0.6 }),
  leatherTan: new THREE.MeshStandardMaterial({ color: 0xa8733e, roughness: 0.6 }),
  chairWood: woodMat(woodMid, 1, 1, 0xa87f52),
  tableWood: woodMat(woodMid, 1, 1, 0x9a6f42),
  blackMetal: new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.4, metalness: 0.7 }),
  darkWood: woodMat(woodDark, 1, 1),
  lampShade: new THREE.MeshStandardMaterial({ color: 0xfff0d0, emissive: 0xffd090, emissiveIntensity: 1.6, roughness: 0.6, side: THREE.DoubleSide }),
  lampShadeAmber: new THREE.MeshStandardMaterial({ color: 0xffd9a0, emissive: 0xffa040, emissiveIntensity: 1.2, roughness: 0.7, side: THREE.DoubleSide }),
  bulb: new THREE.MeshStandardMaterial({ color: 0xfff6e0, emissive: 0xfff0d0, emissiveIntensity: 3 }),
  leaf: new THREE.MeshStandardMaterial({ color: 0x2f5a33, roughness: 0.85 }),
  leafDark: new THREE.MeshStandardMaterial({ color: 0x1e3f24, roughness: 0.9 }),
  terracotta: new THREE.MeshStandardMaterial({ color: 0x8a4a2a, roughness: 0.8 }),
  ceramic: new THREE.MeshStandardMaterial({ color: 0xe8e0d0, roughness: 0.35, metalness: 0.05 }),
  glassBottle: new THREE.MeshStandardMaterial({ color: 0x2a4a2a, roughness: 0.1, metalness: 0.1, transparent: true, opacity: 0.7 }),
  glassCup: new THREE.MeshStandardMaterial({ color: 0xd8e8f0, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.35 }),
  water: new THREE.MeshStandardMaterial({ color: 0x1a3a3a, roughness: 0.05, metalness: 0.3 }),
  book: [
    new THREE.MeshStandardMaterial({ color: 0x6a2a2a, roughness: 0.8 }),
    new THREE.MeshStandardMaterial({ color: 0x2a3a5a, roughness: 0.8 }),
    new THREE.MeshStandardMaterial({ color: 0x3a4a2a, roughness: 0.8 }),
    new THREE.MeshStandardMaterial({ color: 0x8a7a4a, roughness: 0.8 }),
    new THREE.MeshStandardMaterial({ color: 0x4a2a3a, roughness: 0.8 }),
  ],
  windowFrame: woodMat(woodDark, 1, 1, 0x2a1a10),
  glassPane: new THREE.MeshStandardMaterial({ color: 0x9fd4ff, transparent: true, opacity: 0.12, roughness: 0.02, metalness: 0.3, side: THREE.DoubleSide }),
};

// カフェ専用の配置ヘルパー(カフェ空間の外に飛び出さないよう注意)
const CAFE = { x0: -19, x1: -9, z0: -10, z1: 10, floorY: 0.05, ceilY: 4.0 };
const CF = CAFE.floorY;

function cbox(w, h, d, material, x, y, z, rotY = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  m.position.set(x, CF + y, z);
  if (rotY) m.rotation.y = rotY;
  m.castShadow = true;
  m.receiveShadow = true;
  scene.add(m);
  return m;
}

// ---------- 1. 床・天井・壁 ----------
// 石畳の床
const cafeFloorMesh = new THREE.Mesh(new THREE.PlaneGeometry(10, 20), cafeMat.floor);
cafeFloorMesh.rotation.x = -Math.PI / 2;
cafeFloorMesh.position.set(-14, CF + 0.005, 0);
cafeFloorMesh.receiveShadow = true;
scene.add(cafeFloorMesh);

// 木の梁天井
const cafeCeiling = new THREE.Mesh(new THREE.PlaneGeometry(10, 20), cafeMat.ceilingWood);
cafeCeiling.rotation.x = Math.PI / 2;
cafeCeiling.position.set(-14, CF + 3.95, 0);
cafeCeiling.receiveShadow = true;
scene.add(cafeCeiling);
// 梁(横方向、z に沿って)
for (let i = 0; i < 7; i++) {
  const z = -9 + i * 3.2;
  cbox(9.6, 0.18, 0.16, cafeMat.beam, -14, 3.82, z);
}
// 梁(縦方向)
cbox(0.16, 0.2, 19.6, cafeMat.beam, -18.8, 3.8, 0);
cbox(0.16, 0.2, 19.6, cafeMat.beam, -9.2, 3.8, 0);
// 中央の太い梁
cbox(0.24, 0.24, 19.6, cafeMat.beam, -14, 3.78, 0);

// 壁: 奥(z=-10)は木のスラット壁
cbox(9.6, 3.9, 0.18, cafeMat.wallWood, -14, 1.95, -9.9);
// 木のスラット(縦格子)
for (let i = 0; i < 40; i++) {
  const x = -18.6 + i * 0.24;
  cbox(0.05, 3.2, 0.08, cafeMat.darkWood, x, 1.7, -9.75);
}
// 左壁(x=-19)は漆喰
cbox(0.18, 3.9, 19.6, cafeMat.plaster, -18.95, 1.95, 0);
// 右壁(x=-9)も漆喰(一部ガラス)
cbox(0.18, 3.9, 6, cafeMat.plaster, -9.05, 1.95, -6);
cbox(0.18, 3.9, 4, cafeMat.plaster, -9.05, 1.95, 8);
// 右壁のガラス(中央 z=-1..5)
cbox(0.1, 2.8, 6, cafeMat.glassPane, -9.05, 1.55, 1, 0);

// 前面(z=10)のガラスと木枠
cbox(9.6, 0.3, 0.15, cafeMat.windowFrame, -14, 3.8, 9.9);
cbox(9.6, 0.12, 0.15, cafeMat.windowFrame, -14, 0.1, 9.9);
// 窓の縦框
for (let i = 0; i < 6; i++) {
  cbox(0.08, 3.7, 0.12, cafeMat.windowFrame, -18.5 + i * 1.8, 1.95, 9.9);
}
// ガラス
cbox(9.6, 3.7, 0.04, cafeMat.glassPane, -14, 1.95, 9.92, 0);

// ---------- 2. 長い木のカウンター(参考写真1) ----------
// カウンター(奥壁沿い、x=-18..-9.5, z=-8.5)
const barX0 = -18.4, barX1 = -9.6;
const barLen = barX1 - barX0;
const barCx = (barX0 + barX1) / 2;
// カウンター天板(木目)
cbox(barLen, 0.1, 0.85, cafeMat.counterTop, barCx, 1.05, -8.0);
// カウンター前面(黒い石材)
cbox(barLen, 0.95, 0.12, cafeMat.counterBody, barCx, 0.52, -7.62);
// カウンター背面(黒)
cbox(barLen, 0.95, 0.12, cafeMat.counterBody, barCx, 0.52, -8.38);
// カウンター足元
cbox(barLen, 0.12, 0.8, cafeMat.counterBase, barCx, 0.06, -8.0);
// カウンターのフットレール(真鍮)
cbox(barLen, 0.05, 0.05, cafeMat.brass, barCx, 0.28, -7.5);

// カウンター上の小物
// エスプレッソマシン
cbox(0.8, 0.65, 0.55, cafeMat.blackMetal, -16.8, 1.42, -8.1);
cbox(0.6, 0.1, 0.4, cafeMat.brass, -16.8, 1.76, -8.1);
cbox(0.12, 0.25, 0.12, cafeMat.copper, -16.8, 1.6, -7.85);
// グラインダー
cbox(0.25, 0.55, 0.25, cafeMat.blackMetal, -17.6, 1.37, -8.1);
cbox(0.18, 0.2, 0.18, cafeMat.brass, -17.6, 1.72, -8.1);
// ポット・ケトル
const kettle = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), cafeMat.copper);
kettle.position.set(-13.5, CF + 1.22, -8.1);
kettle.scale.y = 0.8;
scene.add(kettle);
cbox(0.06, 0.12, 0.06, cafeMat.copper, -13.5, 1.38, -8.1);
// 湯呑み・カップ
for (let i = 0; i < 6; i++) {
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.09, 12), cafeMat.ceramic);
  cup.position.set(-15.6 + i * 0.3, CF + 1.15, -8.15);
  scene.add(cup);
}
// カウンター下のボトル棚(奥壁側)
for (let i = 0; i < 10; i++) {
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.28, 10), cafeMat.glassBottle);
  b.position.set(-18 + i * 0.55, CF + 1.75, -9.3);
  scene.add(b);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.1, 8), cafeMat.glassBottle);
  neck.position.set(-18 + i * 0.55, CF + 1.95, -9.3);
  scene.add(neck);
}

// ---------- 3. バースツール(革張り、参考写真1) ----------
function barStool(x, z) {
  // 座面(革)
  const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.07, 16), cafeMat.leather);
  seat.position.set(x, CF + 0.72, z);
  seat.castShadow = true;
  scene.add(seat);
  // 背もたれ(木のアーチ)
  const back = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.035, 8, 16, Math.PI), cafeMat.chairWood);
  back.position.set(x, CF + 0.86, z - 0.18);
  back.rotation.x = Math.PI / 2;
  back.rotation.z = Math.PI;
  scene.add(back);
  // 脚(4本、木)
  for (const [dx, dz] of [[-0.15, -0.15], [0.15, -0.15], [-0.15, 0.15], [0.15, 0.15]]) {
    cbox(0.04, 0.7, 0.04, cafeMat.chairWood, x + dx, 0.35, z + dz);
  }
  // 横桟
  cbox(0.34, 0.03, 0.03, cafeMat.chairWood, x, 0.2, z - 0.15);
  cbox(0.34, 0.03, 0.03, cafeMat.chairWood, x, 0.2, z + 0.15);
}
for (let i = 0; i < 8; i++) {
  barStool(-17.8 + i * 1.15, -7.0);
}

// ---------- 4. テーブル席(参考写真2・4・5) ----------
function cafeTable(x, z, w = 1.2, d = 0.8) {
  // 天板
  cbox(w, 0.06, d, cafeMat.tableWood, x, 0.75, z);
  // 縁(金属)
  cbox(w + 0.04, 0.02, d + 0.04, cafeMat.blackMetal, x, 0.71, z);
  // 脚(金属)
  for (const [dx, dz] of [[-w / 2 + 0.1, -d / 2 + 0.1], [w / 2 - 0.1, -d / 2 + 0.1], [-w / 2 + 0.1, d / 2 - 0.1], [w / 2 - 0.1, d / 2 - 0.1]]) {
    cbox(0.05, 0.72, 0.05, cafeMat.blackMetal, x + dx, 0.36, z + dz);
  }
}
function chair(x, z, rotY = 0, leather = cafeMat.leatherDark) {
  const g = new THREE.Group();
  // 座面
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.05, 0.44), leather);
  seat.position.set(0, 0.45, 0);
  seat.castShadow = true;
  g.add(seat);
  // 背もたれ
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.45, 0.05), leather);
  back.position.set(0, 0.7, -0.2);
  back.castShadow = true;
  g.add(back);
  // 背もたれ枠(木)
  const backFrame = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.05, 0.06), cafeMat.chairWood);
  backFrame.position.set(0, 0.92, -0.2);
  g.add(backFrame);
  // 脚(木)
  for (const [dx, dz] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.45, 0.04), cafeMat.chairWood);
    leg.position.set(dx, 0.22, dz);
    leg.castShadow = true;
    g.add(leg);
  }
  // 肘掛け
  for (const sx of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 0.4), cafeMat.chairWood);
    arm.position.set(sx * 0.22, 0.62, 0);
    g.add(arm);
  }
  g.position.set(x, CF, z);
  g.rotation.y = rotY;
  scene.add(g);
}

// テーブル配置(窓際・中央)
const tables = [
  [-17.5, 6.5, 0], [-15.0, 6.5, 0], [-12.5, 6.5, 0],
  [-17.5, 3.0, 0], [-12.5, 3.0, 0],
  [-17.5, -0.5, 0], [-12.5, -0.5, 0],
];
tables.forEach(([x, z]) => {
  cafeTable(x, z, 1.1, 0.75);
  chair(x - 0.65, z, Math.PI / 2);
  chair(x + 0.65, z, -Math.PI / 2);
  chair(x, z - 0.6, 0);
  chair(x, z + 0.6, Math.PI);
});

// ---------- 5. 革のラウンジチェア(参考写真2・7) ----------
function loungeChair(x, z, rotY = 0, material = cafeMat.leatherTan) {
  const g = new THREE.Group();
  // 座面
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.14, 0.7), material);
  seat.position.set(0, 0.42, 0);
  seat.castShadow = true;
  g.add(seat);
  // 背もたれ
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.62, 0.12), material);
  back.position.set(0, 0.72, -0.3);
  back.rotation.x = -0.15;
  back.castShadow = true;
  g.add(back);
  // 肘掛け
  for (const sx of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.65), material);
    arm.position.set(sx * 0.35, 0.55, 0);
    g.add(arm);
  }
  // 脚(木、テーパー)
  for (const [dx, dz] of [[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.02, 0.4, 8), cafeMat.chairWood);
    leg.position.set(dx, 0.2, dz);
    g.add(leg);
  }
  g.position.set(x, CF, z);
  g.rotation.y = rotY;
  scene.add(g);
}
// 左壁沿いのラウンジ
loungeChair(-17.8, -3.5, Math.PI / 2);
loungeChair(-17.8, -5.0, Math.PI / 2, cafeMat.leather);
loungeChair(-16.0, -3.5, -Math.PI / 2, cafeMat.leatherRed);
// ラウンジ用の丸テーブル
function roundTable(x, z, r = 0.45) {
  const top = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.05, 20), cafeMat.tableWood);
  top.position.set(x, CF + 0.6, z);
  top.castShadow = true;
  scene.add(top);
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.6, 8), cafeMat.blackMetal);
  leg.position.set(x, CF + 0.3, z);
  scene.add(leg);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.03, 20), cafeMat.blackMetal);
  base.position.set(x, CF + 0.02, z);
  scene.add(base);
}
roundTable(-17.0, -4.2, 0.42);
roundTable(-17.0, -1.5, 0.42);

// ---------- 6. 革のソファ(参考写真2・6) ----------
function leatherSofa(x, z, w = 2.2, rotY = 0) {
  const g = new THREE.Group();
  const seat = new THREE.Mesh(new THREE.BoxGeometry(w, 0.22, 0.85), cafeMat.leather);
  seat.position.set(0, 0.4, 0);
  seat.castShadow = true;
  g.add(seat);
  // 背もたれ
  const back = new THREE.Mesh(new THREE.BoxGeometry(w, 0.55, 0.16), cafeMat.leather);
  back.position.set(0, 0.72, -0.35);
  back.castShadow = true;
  g.add(back);
  // 背もたれクッション
  const cushion = new THREE.Mesh(new THREE.BoxGeometry(w - 0.2, 0.3, 0.08), cafeMat.leatherDark);
  cushion.position.set(0, 0.72, -0.26);
  g.add(cushion);
  // 肘掛け
  for (const sx of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.5, 0.85), cafeMat.leather);
    arm.position.set(sx * (w / 2 - 0.07), 0.5, 0);
    arm.castShadow = true;
    g.add(arm);
  }
  // 脚
  for (const [dx, dz] of [[-w / 2 + 0.15, -0.3], [w / 2 - 0.15, -0.3], [-w / 2 + 0.15, 0.3], [w / 2 - 0.15, 0.3]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.025, 0.3, 8), cafeMat.blackMetal);
    leg.position.set(dx, 0.15, dz);
    g.add(leg);
  }
  g.position.set(x, CF, z);
  g.rotation.y = rotY;
  scene.add(g);
}
leatherSofa(-17.5, 8.6, 2.4, 0);
// ソファ前のローテーブル
cbox(1.4, 0.4, 0.7, cafeMat.tableWood, -17.5, 0.2, 7.2);

// ---------- 7. 本棚・ディスプレイ棚(参考写真3) ----------
function bookshelf(x, z, w, h, rotY = 0, shelves = 5) {
  const g = new THREE.Group();
  // 背板
  const back = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.04), cafeMat.darkWood);
  back.position.set(0, h / 2, 0);
  g.add(back);
  // 棚板
  for (let i = 0; i <= shelves; i++) {
    const y = (i / shelves) * h;
    const sh = new THREE.Mesh(new THREE.BoxGeometry(w, 0.04, 0.3), cafeMat.darkWood);
    sh.position.set(0, y, 0.15);
    g.add(sh);
  }
  // 側板
  for (const sx of [-1, 1]) {
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.05, h, 0.3), cafeMat.darkWood);
    side.position.set(sx * (w / 2 - 0.025), h / 2, 0.15);
    g.add(side);
  }
  // 本(ランダム)
  for (let i = 0; i < shelves; i++) {
    const y = (i / shelves) * h + 0.1;
    const count = Math.floor(w / 0.08);
    let curX = -w / 2 + 0.08;
    for (let k = 0; k < count; k++) {
      const bw = 0.04 + Math.random() * 0.03;
      const bh = 0.18 + Math.random() * 0.1;
      if (curX + bw > w / 2 - 0.05) break;
      const book = new THREE.Mesh(
        new THREE.BoxGeometry(bw, bh, 0.18),
        cafeMat.book[Math.floor(Math.random() * cafeMat.book.length)]
      );
      book.position.set(curX + bw / 2, y + bh / 2, 0.15);
      book.rotation.z = (Math.random() - 0.5) * 0.05;
      g.add(book);
      curX += bw + 0.005;
    }
  }
  g.position.set(x, CF, z);
  g.rotation.y = rotY;
  scene.add(g);
}
// 左壁に本棚
bookshelf(-18.6, 2.5, 2.4, 2.6, Math.PI / 2, 5);
bookshelf(-18.6, 5.4, 2.0, 2.6, Math.PI / 2, 5);

// ディスプレイ棚(金属フレーム + 植物)
function displayShelf(x, z, w, h, rotY = 0) {
  const g = new THREE.Group();
  const frameMat = cafeMat.blackMetal;
  // 枠
  for (const [dx, dz] of [[-w / 2, -0.15], [w / 2, -0.15], [-w / 2, 0.15], [w / 2, 0.15]]) {
    const v = new THREE.Mesh(new THREE.BoxGeometry(0.03, h, 0.03), frameMat);
    v.position.set(dx, h / 2, dz);
    g.add(v);
  }
  // 棚板(ガラス風)
  for (let i = 0; i < 3; i++) {
    const y = 0.3 + i * (h / 3);
    const sh = new THREE.Mesh(new THREE.BoxGeometry(w, 0.02, 0.3), cafeMat.blackMetal);
    sh.position.set(0, y, 0);
    g.add(sh);
  }
  // 鉢植え
  for (let i = 0; i < 3; i++) {
    const y = 0.3 + i * (h / 3) + 0.12;
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.15, 10), cafeMat.terracotta);
    pot.position.set(-w / 2 + 0.3 + i * (w / 3), y, 0);
    g.add(pot);
    const leaves = new THREE.Mesh(new THREE.IcosahedronGeometry(0.15, 0), cafeMat.leaf);
    leaves.position.set(-w / 2 + 0.3 + i * (w / 3), y + 0.18, 0);
    g.add(leaves);
  }
  g.position.set(x, CF, z);
  g.rotation.y = rotY;
  scene.add(g);
}
displayShelf(-10.2, -2.0, 2.0, 2.2, -Math.PI / 2);

// ---------- 8. 植物(参考写真3・6) ----------
function bigPlant(x, z, scale = 1) {
  // 鉢
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.3 * scale, 0.24 * scale, 0.5 * scale, 12), cafeMat.terracotta);
  pot.position.set(x, CF + 0.25 * scale, z);
  pot.castShadow = true;
  scene.add(pot);
  // 幹
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.03 * scale, 0.05 * scale, 1.6 * scale, 8), cafeMat.darkWood);
  trunk.position.set(x, CF + 1.1 * scale, z);
  scene.add(trunk);
  // 葉(複数の球)
  for (let i = 0; i < 7; i++) {
    const r = (0.25 + Math.random() * 0.3) * scale;
    const leaf = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), i % 2 ? cafeMat.leaf : cafeMat.leafDark);
    const ang = (i / 7) * Math.PI * 2;
    const rad = 0.3 * scale * (0.4 + Math.random() * 0.8);
    leaf.position.set(x + Math.cos(ang) * rad, CF + (1.4 + Math.random() * 0.9) * scale, z + Math.sin(ang) * rad);
    leaf.castShadow = true;
    scene.add(leaf);
  }
}
bigPlant(-18.4, 8.8, 1.1);
bigPlant(-9.8, 8.5, 0.9);
bigPlant(-9.6, -8.6, 1.0);
bigPlant(-16.5, -2.0, 0.8);

// ---------- 9. ペンダントライト(参考写真1・4・5) ----------
function pendantLamp(x, z, y, type = 'cone') {
  // コード
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, CF + 3.9 - y, 6), cafeMat.blackMetal);
  cord.position.set(x, (CF + 3.9 + y) / 2, z);
  scene.add(cord);
  // シェード
  let shade;
  if (type === 'cone') {
    shade = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.22, 16, 1, true), cafeMat.lampShade);
  } else if (type === 'dome') {
    shade = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), cafeMat.lampShadeAmber);
  } else {
    shade = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.24, 12, 1, true), cafeMat.lampShade);
  }
  shade.position.set(x, y, z);
  shade.rotation.x = Math.PI;
  if (type === 'dome') shade.rotation.x = 0;
  scene.add(shade);
  // 電球
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 10), cafeMat.bulb);
  bulb.position.set(x, y - 0.04, z);
  scene.add(bulb);
  // 実照明
  const light = new THREE.PointLight(0xffc880, 9, 7, 2);
  light.position.set(x, y - 0.15, z);
  scene.add(light);
}
// カウンター上のペンダント(3灯)
pendantLamp(-17.0, -8.0, CF + 2.7, 'cone');
pendantLamp(-14.5, -8.0, CF + 2.7, 'dome');
pendantLamp(-12.0, -8.0, CF + 2.7, 'cone');
// 中央のテーブル上
pendantLamp(-15.0, 4.5, CF + 2.6, 'dome');
pendantLamp(-12.5, 1.0, CF + 2.6, 'cone');
// 窓際
pendantLamp(-17.5, 6.5, CF + 2.5, 'cone');
pendantLamp(-12.5, 6.5, CF + 2.5, 'cone');

// ---------- 10. アート作品(参考写真2) ----------
function artFrame(x, z, w, h, rotY, color) {
  const g = new THREE.Group();
  const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, h + 0.08, 0.04), cafeMat.darkWood);
  g.add(frame);
  const canvas = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ color, roughness: 0.9 }));
  canvas.position.z = 0.03;
  g.add(canvas);
  // 簡易的な人物画(白地に黒い線)
  const figure = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.3, h * 0.7), new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.8 }));
  figure.position.set(0, 0, 0.035);
  g.add(figure);
  g.position.set(x, CF + 2.0, z);
  g.rotation.y = rotY;
  scene.add(g);
}
artFrame(-18.85, 0.0, 0.8, 1.1, Math.PI / 2, 0xf5f0e8);
artFrame(-18.85, -1.2, 0.7, 1.0, Math.PI / 2, 0xf0ebe0);
artFrame(-9.15, -8.0, 0.8, 1.1, -Math.PI / 2, 0xf5f0e8);

// ---------- 11. 壁の照明(参考写真3・4) ----------
function wallSconce(x, z, rotY) {
  const g = new THREE.Group();
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.3, 6), cafeMat.brass);
  arm.rotation.z = Math.PI / 2;
  arm.position.set(0.15, 0, 0);
  g.add(arm);
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.08, 0.16, 12, 1, true), cafeMat.lampShadeAmber);
  shade.position.set(0.3, 0.1, 0);
  g.add(shade);
  const light = new THREE.PointLight(0xffb060, 5, 4, 2);
  light.position.set(0.3, 0.1, 0);
  g.add(light);
  g.position.set(x, CF + 2.2, z);
  g.rotation.y = rotY;
  scene.add(g);
}
wallSconce(-18.9, -3.0, 0);
wallSconce(-18.9, 4.5, 0);
wallSconce(-9.1, 0.5, Math.PI);

// ---------- 12. 共有ボード(壁に設置) ----------
cbox(2.2, 1.4, 0.06, new THREE.MeshStandardMaterial({ color: 0xf0f0e8, roughness: 0.9 }), -10.5, 1.7, -9.6);
// ボードの枠
cbox(2.3, 0.05, 0.08, cafeMat.darkWood, -10.5, 2.42, -9.6);
cbox(2.3, 0.05, 0.08, cafeMat.darkWood, -10.5, 0.98, -9.6);
cbox(0.05, 1.45, 0.08, cafeMat.darkWood, -9.4, 1.7, -9.6);
cbox(0.05, 1.45, 0.08, cafeMat.darkWood, -11.6, 1.7, -9.6);

// ---------- 13. 天井の照明(スポット) ----------
for (const [x, z] of [[-16, 2], [-12, -3], [-16, -6], [-11, 6]]) {
  const spot = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.1, 10), cafeMat.blackMetal);
  spot.position.set(x, CF + 3.85, z);
  scene.add(spot);
}

// ---------- 14. 小物: カップ・トレイ・メニュー ----------
function coffeeCup(x, z, y = 0.78) {
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.035, 0.07, 12), cafeMat.ceramic);
  cup.position.set(x, CF + y, z);
  scene.add(cup);
  const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.01, 16), cafeMat.ceramic);
  saucer.position.set(x, CF + y - 0.045, z);
  scene.add(saucer);
  // コーヒー(液体)
  const coffee = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.035, 0.01, 12), new THREE.MeshStandardMaterial({ color: 0x2a1a0a, roughness: 0.2 }));
  coffee.position.set(x, CF + y + 0.03, z);
  scene.add(coffee);
}
tables.forEach(([x, z]) => {
  coffeeCup(x - 0.2, z + 0.1);
  coffeeCup(x + 0.25, z - 0.15);
  // メニュー(小さな板)
  cbox(0.15, 0.01, 0.22, cafeMat.ceramic, x, 0.8, z + 0.25);
});

}
