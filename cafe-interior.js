// ============================================================
// カフェ内装(作り込み版 v2)
// 参考写真:
//  1) 木の梁天井 + 長い木のカウンター + 真鍮のペンダント + 革のバースツール
//  2) 白い壁 + 革張りラウンジ + 大窓 + シャンデリア
//  3) 木の床 + 本棚 + 観葉植物 + ランタン照明
//  4) 丸太のカウンター + 木の梁 + ガラスシェードのペンダント + 編み込みスツール
//  5) 白い天井 + 黒いペンダント + 黄色い丸テーブル + 鉄の棚
//  6) 木の壁 + 階段 + 木のテーブル + コンクリート床
//  7) コンクリート打ちっぱなし + 木の長カウンター + 金属棚 + 革椅子
// ============================================================

window.buildCafeInterior = function buildCafeInterior(THREE, parent, addText) {
  // 内装のオブジェクトは専用グループに入れて、まとめて表示/非表示できるようにする
  const scene = new THREE.Group();
  parent.add(scene);

  // ============================================================
  // テクスチャ生成(手続き的)
  // ============================================================
  function canvasTex(w, h, draw) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = 4;
    return tex;
  }

  // 木目(板張り)
  function makeWoodTexture(base, dark, light, plankCount = 6) {
    return canvasTex(512, 512, (ctx, W, H) => {
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, W, H);
      // 木目(細かい線)
      for (let i = 0; i < 1400; i++) {
        ctx.strokeStyle = Math.random() > 0.5 ? dark : light;
        ctx.globalAlpha = 0.03 + Math.random() * 0.12;
        ctx.lineWidth = 0.4 + Math.random() * 1.8;
        const y = Math.random() * H;
        ctx.beginPath();
        ctx.moveTo(0, y);
        for (let x = 0; x <= W; x += 24) {
          ctx.lineTo(x, y + Math.sin(x * 0.018 + i * 0.7) * (1.5 + Math.random() * 4));
        }
        ctx.stroke();
      }
      // 節
      for (let k = 0; k < 6; k++) {
        const cx = Math.random() * W, cy = Math.random() * H;
        for (let r = 2; r < 14; r += 2) {
          ctx.globalAlpha = 0.1;
          ctx.strokeStyle = dark;
          ctx.beginPath();
          ctx.ellipse(cx, cy, r * 1.8, r, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      // 板の継ぎ目
      ctx.globalAlpha = 0.35;
      ctx.strokeStyle = dark;
      ctx.lineWidth = 1.2;
      for (let i = 0; i <= plankCount; i++) {
        const x = (i / plankCount) * W;
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    });
  }

  // 石畳(スレート)
  function makeSlateTexture() {
    return canvasTex(512, 512, (ctx, W, H) => {
      ctx.fillStyle = '#2a2a2c';
      ctx.fillRect(0, 0, W, H);
      const cols = 5, rows = 5;
      const w = W / cols, h = H / rows;
      for (let r = 0; r < rows; r++) {
        for (let cc = 0; cc < cols; cc++) {
          const off = (r % 2) * (w / 2);
          const g = 52 + Math.random() * 26;
          ctx.fillStyle = `rgb(${g},${g},${g + 4})`;
          ctx.fillRect(cc * w + off + 2.5, r * h + 2.5, w - 5, h - 5);
          // 石の模様
          for (let k = 0; k < 70; k++) {
            ctx.fillStyle = `rgba(${Math.random() > 0.5 ? 255 : 0},${Math.random() > 0.5 ? 255 : 0},0,${Math.random() * 0.06})`;
            ctx.fillRect(cc * w + off + Math.random() * w, r * h + Math.random() * h, 1 + Math.random() * 3, 1 + Math.random() * 3);
          }
        }
      }
      // 目地
      ctx.strokeStyle = '#141414';
      ctx.lineWidth = 3;
      for (let r = 0; r <= rows; r++) {
        ctx.beginPath(); ctx.moveTo(0, r * h); ctx.lineTo(W, r * h); ctx.stroke();
      }
    });
  }

  // 漆喰
  function makePlasterTexture() {
    return canvasTex(256, 256, (ctx, W, H) => {
      ctx.fillStyle = '#ddd6cb';
      ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 5000; i++) {
        const g = 190 + Math.random() * 55;
        ctx.fillStyle = `rgba(${g},${g - 6},${g - 14},${Math.random() * 0.35})`;
        ctx.fillRect(Math.random() * W, Math.random() * H, 1 + Math.random() * 2.5, 1 + Math.random() * 2.5);
      }
      // うっすら陰影
      for (let i = 0; i < 12; i++) {
        const grd = ctx.createRadialGradient(Math.random() * W, Math.random() * H, 4, Math.random() * W, Math.random() * H, 80);
        grd.addColorStop(0, 'rgba(120,110,95,0.06)');
        grd.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, W, H);
      }
    });
  }

  // コンクリート
  function makeConcreteTexture() {
    return canvasTex(512, 512, (ctx, W, H) => {
      ctx.fillStyle = '#6a6662';
      ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 9000; i++) {
        const g = 80 + Math.random() * 60;
        ctx.fillStyle = `rgba(${g},${g},${g - 4},${Math.random() * 0.25})`;
        ctx.fillRect(Math.random() * W, Math.random() * H, 1 + Math.random() * 3, 1 + Math.random() * 3);
      }
      // ひび・汚れ
      for (let i = 0; i < 6; i++) {
        ctx.strokeStyle = 'rgba(30,28,26,0.15)';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        let x = Math.random() * W, y = Math.random() * H;
        ctx.moveTo(x, y);
        for (let k = 0; k < 8; k++) {
          x += (Math.random() - 0.5) * 40;
          y += Math.random() * 30;
          ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    });
  }

  // 革
  function makeLeatherTexture(base, dark) {
    return canvasTex(256, 256, (ctx, W, H) => {
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 4000; i++) {
        ctx.fillStyle = `rgba(0,0,0,${Math.random() * 0.12})`;
        ctx.fillRect(Math.random() * W, Math.random() * H, 1 + Math.random() * 2, 1 + Math.random() * 2);
      }
      for (let i = 0; i < 800; i++) {
        ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.06})`;
        ctx.fillRect(Math.random() * W, Math.random() * H, 1, 1);
      }
      // しわ
      for (let i = 0; i < 30; i++) {
        ctx.strokeStyle = dark;
        ctx.globalAlpha = 0.08;
        ctx.lineWidth = 1;
        ctx.beginPath();
        const x = Math.random() * W, y = Math.random() * H;
        ctx.moveTo(x, y);
        ctx.bezierCurveTo(x + 20, y + 5, x + 30, y - 10, x + 50, y + 3);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    });
  }

  // 本の背表紙(まとめて描いて面に貼る)
  function makeBookSpineTexture() {
    return canvasTex(512, 256, (ctx, W, H) => {
      ctx.fillStyle = '#241a12';
      ctx.fillRect(0, 0, W, H);
      const colors = ['#6a2a2a', '#2a3a5a', '#3a4a2a', '#8a7a4a', '#4a2a3a', '#5a3a22', '#2a4a4a', '#7a5a2a'];
      let x = 0;
      while (x < W) {
        const bw = 6 + Math.random() * 14;
        const bh = H * (0.65 + Math.random() * 0.3);
        ctx.fillStyle = colors[Math.floor(Math.random() * colors.length)];
        ctx.fillRect(x, H - bh, bw - 1, bh);
        // 金の飾り線
        if (Math.random() > 0.5) {
          ctx.fillStyle = 'rgba(200,170,90,0.6)';
          ctx.fillRect(x + 1, H - bh + 6, bw - 3, 1.5);
          ctx.fillRect(x + 1, H - 10, bw - 3, 1.5);
        }
        x += bw;
      }
    });
  }

  const texWoodDark = makeWoodTexture('#3a2517', '#1a0d06', '#5a3a22', 5);
  const texWoodMid = makeWoodTexture('#6b4a2e', '#3d2414', '#8a6440', 6);
  const texWoodLight = makeWoodTexture('#a88258', '#6b4a2e', '#c9a87a', 8);
  const texWoodFloor = makeWoodTexture('#7a5634', '#3d2414', '#a07a4e', 10);
  const texSlate = makeSlateTexture();
  const texPlaster = makePlasterTexture();
  const texConcrete = makeConcreteTexture();
  const texLeather = makeLeatherTexture('#5a3a22', '#241208');
  const texLeatherDark = makeLeatherTexture('#2e1c10', '#120a04');
  const texLeatherTan = makeLeatherTexture('#9a6a3a', '#5a3a1a');
  const texLeatherRed = makeLeatherTexture('#6a2218', '#2a0c06');
  const texBooks = makeBookSpineTexture();

  // 葉の形をしたテクスチャ(アルファ付き)
  function makeLeafTexture(baseColor, veinColor) {
    return canvasTex(128, 256, (ctx, W, H) => {
      ctx.clearRect(0, 0, W, H);
      // 葉の形(先端が尖った楕円)
      ctx.beginPath();
      ctx.moveTo(W / 2, 4);
      ctx.bezierCurveTo(W * 0.95, H * 0.25, W * 0.95, H * 0.75, W / 2, H - 4);
      ctx.bezierCurveTo(W * 0.05, H * 0.75, W * 0.05, H * 0.25, W / 2, 4);
      ctx.closePath();
      // グラデーション(光沢)
      const grd = ctx.createLinearGradient(0, 0, W, 0);
      grd.addColorStop(0, baseColor);
      grd.addColorStop(0.45, veinColor);
      grd.addColorStop(0.55, baseColor);
      grd.addColorStop(1, baseColor);
      ctx.fillStyle = grd;
      ctx.fill();
      // 葉脈
      ctx.strokeStyle = 'rgba(180,200,150,0.45)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(W / 2, 8);
      ctx.lineTo(W / 2, H - 8);
      ctx.stroke();
      for (let i = 1; i < 12; i++) {
        const y = (i / 12) * H;
        ctx.beginPath();
        ctx.moveTo(W / 2, y);
        ctx.lineTo(W * 0.5 - W * 0.35 * (1 - Math.abs(i - 6) / 6), y + 8);
        ctx.moveTo(W / 2, y);
        ctx.lineTo(W * 0.5 + W * 0.35 * (1 - Math.abs(i - 6) / 6), y + 8);
        ctx.stroke();
      }
      // ハイライト
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.beginPath();
      ctx.ellipse(W * 0.38, H * 0.4, W * 0.1, H * 0.18, -0.2, 0, Math.PI * 2);
      ctx.fill();
    });
  }
  const leafTexA = makeLeafTexture('#2a5a2e', '#3a7a3a');
  const leafTexB = makeLeafTexture('#1e3e24', '#2a5a2e');
  const leafTexC = makeLeafTexture('#3e6a32', '#4e8a3e');
  const leafMatA = new THREE.MeshStandardMaterial({ map: leafTexA, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.7, color: 0xffffff });
  const leafMatB = new THREE.MeshStandardMaterial({ map: leafTexB, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.75, color: 0xffffff });
  const leafMatC = new THREE.MeshStandardMaterial({ map: leafTexC, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.7, color: 0xffffff });
  const leafMats = [leafMatA, leafMatB, leafMatC];

  function tiledMat(tex, rx, ry, opts = {}) {
    const t = tex.clone();
    t.needsUpdate = true;
    t.repeat.set(rx, ry);
    return new THREE.MeshStandardMaterial(Object.assign({ map: t, roughness: 0.75, metalness: 0.02 }, opts));
  }

  // ============================================================
  // マテリアル
  // ============================================================
  const M = {
    floorSlate: tiledMat(texSlate, 4, 8, { roughness: 0.9 }),
    floorWood: tiledMat(texWoodFloor, 3, 6, { roughness: 0.65 }),
    ceilWood: tiledMat(texWoodLight, 2, 4, { roughness: 0.8, color: 0xffe2b8 }),
    beam: tiledMat(texWoodDark, 1, 6, { roughness: 0.75 }),
    wallWood: tiledMat(texWoodMid, 2, 2, { roughness: 0.78 }),
    wallPlaster: tiledMat(texPlaster, 3, 2, { roughness: 0.95 }),
    concrete: tiledMat(texConcrete, 3, 3, { roughness: 0.92 }),
    counterTop: tiledMat(texWoodMid, 4, 1, { roughness: 0.45, metalness: 0.05 }),
    tableTop: tiledMat(texWoodMid, 1, 1, { roughness: 0.5 }),
    chairWood: tiledMat(texWoodMid, 1, 1, { roughness: 0.7 }),
    darkWood: tiledMat(texWoodDark, 1, 1, { roughness: 0.7 }),
    counterBody: new THREE.MeshStandardMaterial({ color: 0x14100c, roughness: 0.35, metalness: 0.25 }),
    brass: new THREE.MeshStandardMaterial({ color: 0xd4af62, roughness: 0.28, metalness: 0.95 }),
    brassDark: new THREE.MeshStandardMaterial({ color: 0x8a6a32, roughness: 0.4, metalness: 0.9 }),
    copper: new THREE.MeshStandardMaterial({ color: 0xc07838, roughness: 0.35, metalness: 0.9 }),
    leather: tiledMat(texLeather, 1, 1, { roughness: 0.55 }),
    leatherDark: tiledMat(texLeatherDark, 1, 1, { roughness: 0.6 }),
    leatherTan: tiledMat(texLeatherTan, 1, 1, { roughness: 0.55 }),
    leatherRed: tiledMat(texLeatherRed, 1, 1, { roughness: 0.55 }),
    ironBlack: new THREE.MeshStandardMaterial({ color: 0x151515, roughness: 0.45, metalness: 0.7 }),
    ironDark: new THREE.MeshStandardMaterial({ color: 0x24201c, roughness: 0.55, metalness: 0.6 }),
    shadeCream: new THREE.MeshStandardMaterial({ color: 0xfff2d8, emissive: 0xffd9a0, emissiveIntensity: 2.0, roughness: 0.7, side: THREE.DoubleSide }),
    shadeGlass: new THREE.MeshStandardMaterial({ color: 0xfff6e6, emissive: 0xffe2b0, emissiveIntensity: 1.8, roughness: 0.2, metalness: 0.1, transparent: true, opacity: 0.75, side: THREE.DoubleSide }),
    shadeAmber: new THREE.MeshStandardMaterial({ color: 0xffcf8a, emissive: 0xffa040, emissiveIntensity: 1.9, roughness: 0.6, side: THREE.DoubleSide }),
    bulb: new THREE.MeshStandardMaterial({ color: 0xfff8e8, emissive: 0xfff2d0, emissiveIntensity: 4 }),
    leafA: new THREE.MeshStandardMaterial({ color: 0x2f5a33, roughness: 0.8, side: THREE.DoubleSide }),
    leafB: new THREE.MeshStandardMaterial({ color: 0x1e4024, roughness: 0.85, side: THREE.DoubleSide }),
    leafC: new THREE.MeshStandardMaterial({ color: 0x4a7a3a, roughness: 0.8, side: THREE.DoubleSide }),
    terracotta: new THREE.MeshStandardMaterial({ color: 0x9a5232, roughness: 0.85 }),
    concretePot: new THREE.MeshStandardMaterial({ color: 0x8a8680, roughness: 0.9 }),
    ceramic: new THREE.MeshStandardMaterial({ color: 0xeee8dc, roughness: 0.25, metalness: 0.05 }),
    ceramicDark: new THREE.MeshStandardMaterial({ color: 0x3a3632, roughness: 0.3 }),
    glassBottle: new THREE.MeshStandardMaterial({ color: 0x2a4a2a, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.65 }),
    glassBottleAmber: new THREE.MeshStandardMaterial({ color: 0x6a3a10, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.7 }),
    glassCup: new THREE.MeshStandardMaterial({ color: 0xdfeef6, roughness: 0.02, metalness: 0.1, transparent: true, opacity: 0.3 }),
    coffee: new THREE.MeshStandardMaterial({ color: 0x2a1608, roughness: 0.15, metalness: 0.1 }),
    windowFrame: tiledMat(texWoodDark, 1, 1, { roughness: 0.6 }),
    glassPane: new THREE.MeshStandardMaterial({ color: 0xc8e0f0, transparent: true, opacity: 0.05, roughness: 0.0, metalness: 0.05, side: THREE.DoubleSide, depthWrite: false }),
    books: new THREE.MeshStandardMaterial({ map: texBooks, roughness: 0.85 }),
    chalk: new THREE.MeshStandardMaterial({ color: 0xf4f2ec, roughness: 0.95 }),
    blackboard: new THREE.MeshStandardMaterial({ color: 0x1a2420, roughness: 0.95 }),
    book: [
      tiledMat(texLeatherRed, 1, 1, { roughness: 0.8 }),
      tiledMat(texLeatherDark, 1, 1, { roughness: 0.8 }),
    ],
  };

  // ============================================================
  // 配置ヘルパー
  // ============================================================
  const CF = 0.05; // 床面
  const CEIL = 4.0;

  function mesh(geo, mat, x, y, z, opts = {}) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, CF + y, z);
    if (opts.rotY) m.rotation.y = opts.rotY;
    if (opts.rotX) m.rotation.x = opts.rotX;
    if (opts.rotZ) m.rotation.z = opts.rotZ;
    m.castShadow = opts.cast !== false && !window.__cafeNoShadow;
    m.receiveShadow = true;
    scene.add(m);
    return m;
  }
  function bx(w, h, d, mat, x, y, z, opts = {}) {
    return mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z, opts);
  }
  function cyl(rt, rb, h, seg, mat, x, y, z, opts = {}) {
    return mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, opts);
  }
  function grp(x, y, z, rotY = 0) {
    const g = new THREE.Group();
    g.position.set(x, CF + y, z);
    g.rotation.y = rotY;
    scene.add(g);
    return g;
  }
  function addTo(g, geo, mat, px, py, pz, opts = {}) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(px, py, pz);
    if (opts.rotX) m.rotation.x = opts.rotX;
    if (opts.rotY) m.rotation.y = opts.rotY;
    if (opts.rotZ) m.rotation.z = opts.rotZ;
    m.castShadow = opts.cast !== false;
    m.receiveShadow = true;
    g.add(m);
    return m;
  }

  // ============================================================
  // 1. 床・天井・壁
  // ============================================================
  // 石畳の床
  const floorMesh = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 10), M.floorSlate);
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.position.set(-14, CF + 0.002, 0);
  floorMesh.receiveShadow = true;
  scene.add(floorMesh);

  // 天井(淡い木の板張り。外から見たときの暗さ対策で明るめに)
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 10), M.ceilWood);
  ceil.rotation.x = Math.PI / 2;
  ceil.position.set(-14, CF + 3.98, 0);
  ceil.receiveShadow = true;
  scene.add(ceil);
  // 天井に暖色の間接光(室内が外から見えるよう明るく保つ)
  for (const [lx, lz] of [[-15, -2], [-11, -2], [-15, 2], [-11, 2]]) {
    const amb = new THREE.PointLight(0xffd8a8, 14, 9, 1.5);
    amb.position.set(lx, CF + 3.4, lz);
    scene.add(amb);
  }

  // 横梁(7本)
  for (let i = 0; i < 8; i++) {
    const z = -9.2 + i * 2.63;
    bx(7.2, 0.2, 0.16, M.beam, -13, 3.84, z);
  }
  // 縦梁(3本)
  bx(0.18, 0.22, 9.6, M.beam, -16.45, 3.82, 0);
  bx(0.18, 0.22, 9.6, M.beam, -9.55, 3.82, 0);
  bx(0.26, 0.26, 9.6, M.beam, -13, 3.8, 0);

  // 奥壁(z=-10): 木のスラット
  bx(7.1, 3.9, 0.16, M.wallWood, -13, 1.95, -4.92);
  for (let i = 0; i < 24; i++) {
    const x = -16.2 + i * 0.32;
    bx(0.07, 3.4, 0.07, M.darkWood, x, 1.75, -4.78);
  }
  // 左壁(x=-19): 漆喰
  bx(0.16, 3.9, 9.6, M.wallPlaster, -16.67, 1.95, 0);
  // 右壁(x=-9): 漆喰(前後)+ 中央ガラス
  bx(0.16, 3.9, 3.4, M.wallPlaster, -9.33, 1.95, -3.2);
  bx(0.16, 3.9, 2.6, M.wallPlaster, -9.33, 1.95, 3.7);
  // 右壁のガラス窓(中央)
  bx(0.05, 2.6, 3.0, M.glassPane, -9.34, 1.6, 0.5);
  // 右壁の窓枠
  bx(0.1, 0.12, 3.2, M.windowFrame, -9.34, 2.95, 0.5);
  bx(0.1, 0.12, 3.2, M.windowFrame, -9.34, 0.3, 0.5);
  for (let i = 0; i < 4; i++) {
    bx(0.1, 2.6, 0.1, M.windowFrame, -9.34, 1.6, -1.0 + i * 1.0);
  }

  // 前面(z=10): 大きなガラス窓 + 木枠(外から店内が見えるようにガラスを透かす)
  // 上枠・下枠
  bx(7.1, 0.35, 0.16, M.windowFrame, -13, 3.82, 4.92);
  bx(7.1, 0.14, 0.16, M.windowFrame, -13, 0.07, 4.92);
  // 左右の柱(壁)
  bx(0.5, 3.9, 0.16, M.wallPlaster, -16.5, 1.95, 4.92);
  bx(0.5, 3.9, 0.16, M.wallPlaster, -9.5, 1.95, 4.92);
  // 縦の桟
  for (let i = 1; i < 6; i++) {
    bx(0.07, 3.7, 0.1, M.windowFrame, -16.2 + i * 1.1, 1.95, 4.94);
  }
  // ガラス(透明・反射弱め。外から店内が見えるよう極力透明に)
  bx(6.6, 3.7, 0.02, M.glassPane, -13, 1.95, 4.96);
  // 前面の明かり漏れ(外から店内の灯りが分かるように)
  const spill = new THREE.PointLight(0xffd0a0, 10, 10, 1.5);
  spill.position.set(-13, CF + 1.6, 4.2);
  scene.add(spill);

  // 窓の外の緑(写真1・2の植栽)
  for (let i = 0; i < 12; i++) {
    const x = -15.8 + Math.random() * 6;
    const z = 5.4 + Math.random() * 0.8;
    const y = 0.8 + Math.random() * 2.2;
    const leaf = new THREE.Mesh(new THREE.PlaneGeometry(0.5 + Math.random() * 0.4, 0.7 + Math.random() * 0.5), leafMats[Math.floor(Math.random() * 3)]);
    leaf.position.set(x, y, z);
    leaf.rotation.y = Math.random() * Math.PI;
    leaf.rotation.x = (Math.random() - 0.5) * 0.6;
    scene.add(leaf);
  }

  // ============================================================
  // 2. 長い木のカウンター(写真1・4・7)
  // ============================================================
  const barX0 = -16.2, barX1 = -9.8;
  const barLen = barX1 - barX0;
  const barCx = (barX0 + barX1) / 2;
  const barZ = -4.1;
  // 天板(木)
  bx(barLen, 0.09, 0.9, M.counterTop, barCx, 1.06, barZ);
  // 天板の縁(木の厚み)
  bx(barLen, 0.05, 0.95, M.darkWood, barCx, 1.01, barZ);
  // 前面パネル(黒い石)
  bx(barLen, 0.92, 0.14, M.counterBody, barCx, 0.51, barZ + 0.4);
  // 背面パネル
  bx(barLen, 0.92, 0.14, M.counterBody, barCx, 0.51, barZ - 0.4);
  // ベース
  bx(barLen, 0.12, 0.85, M.ironDark, barCx, 0.06, barZ);
  // 真鍮のフットレール
  cyl(0.03, 0.03, barLen, 8, M.brass, barCx, 0.28, barZ + 0.52, { rotZ: Math.PI / 2 });
  // フットレール支持
  for (let i = 0; i < 6; i++) {
    bx(0.04, 0.28, 0.04, M.brass, barX0 + 0.6 + i * 1.6, 0.14, barZ + 0.52);
  }

  // カウンター上の什器
  // エスプレッソマシン(大型)
  bx(0.95, 0.5, 0.55, M.ironBlack, -17.3, 1.38, barZ - 0.05);
  bx(0.85, 0.12, 0.5, M.brass, -17.3, 1.68, barZ - 0.05);
  bx(0.15, 0.18, 0.15, M.copper, -17.3, 1.55, barZ + 0.18);
  // グラインダー
  bx(0.22, 0.5, 0.22, M.ironBlack, -16.5, 1.35, barZ - 0.1);
  cyl(0.09, 0.09, 0.16, 12, M.brass, -16.5, 1.66, barZ - 0.1);
  // ケトル(銅)
  const kettle = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 12), M.copper);
  kettle.position.set(-13.2, CF + 1.2, barZ - 0.05);
  kettle.scale.y = 0.75;
  scene.add(kettle);
  cyl(0.05, 0.06, 0.16, 10, M.copper, -13.2, 1.36, barZ - 0.05);
  // カップ・ソーサー
  for (let i = 0; i < 8; i++) {
    const x = -15.6 + i * 0.28;
    cyl(0.045, 0.036, 0.075, 12, M.ceramic, x, 1.15, barZ - 0.1);
    cyl(0.07, 0.07, 0.008, 14, M.ceramic, x, 1.1, barZ - 0.1);
  }
  // カウンター下の棚とボトル
  bx(barLen, 0.05, 0.3, M.darkWood, barCx, 0.7, -4.7);
  for (let i = 0; i < 12; i++) {
    const x = -16.0 + i * 0.6;
    const mat = i % 3 === 0 ? M.glassBottleAmber : M.glassBottle;
    cyl(0.04, 0.045, 0.26, 10, mat, x, 1.9, -4.75);
    cyl(0.016, 0.02, 0.08, 8, mat, x, 2.06, -4.75);
  }
  // カウンター上のペーパー・メニュー
  bx(0.25, 0.01, 0.35, M.chalk, -11.5, 1.12, barZ + 0.1);

  // ============================================================
  // 3. バースツール(写真1: 革のアーチ背もたれ)
  // ============================================================
  function barStool(x, z, leatherMat = M.leather) {
    const g = grp(x, 0, z);
    // 座面(革)
    addTo(g, new THREE.CylinderGeometry(0.22, 0.23, 0.07, 18), leatherMat, 0, 0.72, 0);
    // 座面の縁(木)
    addTo(g, new THREE.TorusGeometry(0.22, 0.015, 8, 18), M.chairWood, 0, 0.7, 0, { rotX: Math.PI / 2 });
    // 背もたれ(木のアーチ + 革)
    const back = addTo(g, new THREE.TorusGeometry(0.24, 0.04, 8, 20, Math.PI), M.chairWood, 0, 0.9, -0.2);
    back.rotation.x = Math.PI / 2;
    back.rotation.z = Math.PI;
    addTo(g, new THREE.CylinderGeometry(0.2, 0.2, 0.16, 12, 1, true), leatherMat, 0, 0.92, -0.2, { rotX: Math.PI / 2 });
    // 脚4本(木)
    for (const [dx, dz] of [[-0.15, -0.15], [0.15, -0.15], [-0.15, 0.15], [0.15, 0.15]]) {
      addTo(g, new THREE.CylinderGeometry(0.022, 0.018, 0.7, 8), M.chairWood, dx, 0.35, dz);
    }
    // 横桟
    addTo(g, new THREE.TorusGeometry(0.18, 0.012, 6, 12, Math.PI), M.chairWood, 0, 0.24, 0, { rotX: Math.PI / 2, rotZ: Math.PI });
  }
  for (let i = 0; i < 8; i++) {
    barStool(-15.6 + i * 0.95, -3.4);
  }

  // ============================================================
  // 4. テーブル席(写真5: 丸テーブル + 黒鉄椅子 / 写真6: 木の角テーブル)
  // ============================================================
  // 黒鉄のウィンザーチェア(写真5)
  function ironChair(x, z, rotY = 0) {
    const g = grp(x, 0, z, rotY);
    // 座面(木)
    addTo(g, new THREE.CylinderGeometry(0.23, 0.23, 0.05, 16), M.chairWood, 0, 0.46, 0);
    // 脚(鉄、細い)
    for (const [dx, dz] of [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]]) {
      addTo(g, new THREE.CylinderGeometry(0.012, 0.012, 0.46, 6), M.ironBlack, dx, 0.23, dz);
    }
    // 背もたれのリング(鉄)
    addTo(g, new THREE.TorusGeometry(0.22, 0.012, 6, 20, Math.PI), M.ironBlack, 0, 0.78, -0.18, { rotX: Math.PI / 2, rotZ: Math.PI });
    // 背の縦棒
    for (let i = 0; i < 7; i++) {
      const ang = Math.PI + (i / 6) * Math.PI;
      addTo(g, new THREE.CylinderGeometry(0.008, 0.008, 0.36, 4), M.ironBlack, Math.cos(ang) * 0.2, 0.64, -0.18 + Math.sin(ang) * 0.02);
    }
    // 座面下のフープ
    addTo(g, new THREE.TorusGeometry(0.17, 0.01, 6, 16), M.ironBlack, 0, 0.2, 0, { rotX: Math.PI / 2 });
  }
  // 丸テーブル(黄色い天板 / 写真5)
  function roundTable(x, z, r = 0.45, topMat = M.tableTop) {
    const g = grp(x, 0, z);
    addTo(g, new THREE.CylinderGeometry(r, r, 0.05, 24), topMat, 0, 0.74, 0);
    addTo(g, new THREE.CylinderGeometry(0.035, 0.035, 0.72, 8), M.ironBlack, 0, 0.37, 0);
    // 十字の脚(鉄)
    addTo(g, new THREE.CylinderGeometry(0.02, 0.02, r * 1.7, 6), M.ironBlack, 0, 0.03, 0, { rotZ: Math.PI / 2 });
    addTo(g, new THREE.CylinderGeometry(0.02, 0.02, r * 1.7, 6), M.ironBlack, 0, 0.03, 0, { rotX: Math.PI / 2 });
  }
  const yellowTop = new THREE.MeshStandardMaterial({ color: 0xd8a838, roughness: 0.4 });

  // 中央エリアの丸テーブル(写真5の配置)
  const roundTables = [
    [-15.4, 2.6], [-13.0, 2.6], [-10.6, 2.6],
    [-15.4, 0.6], [-10.6, 0.6],
    [-15.4, -1.4], [-13.0, -1.4], [-10.6, -1.4],
  ];
  roundTables.forEach(([x, z], idx) => {
    roundTable(x, z, 0.42, idx % 2 === 0 ? yellowTop : M.tableTop);
    ironChair(x - 0.62, z, Math.PI / 2);
    ironChair(x + 0.62, z, -Math.PI / 2);
    ironChair(x, z - 0.62, 0);
    // テーブル上の小物
    cyl(0.04, 0.035, 0.06, 10, M.ceramic, x - 0.12, 0.8, z + 0.08);
    cyl(0.035, 0.035, 0.008, 12, M.ceramic, x - 0.12, 0.765, z + 0.08);
  });

  // 木の角テーブル(写真6)
  function woodTable(x, z, w = 1.0, d = 0.8) {
    const g = grp(x, 0, z);
    addTo(g, new THREE.BoxGeometry(w, 0.05, d), M.tableTop, 0, 0.74, 0);
    // 鉄脚フレーム
    for (const sx of [-1, 1]) {
      addTo(g, new THREE.BoxGeometry(0.04, 0.72, 0.04), M.ironBlack, sx * (w / 2 - 0.08), 0.36, -d / 2 + 0.08);
      addTo(g, new THREE.BoxGeometry(0.04, 0.72, 0.04), M.ironBlack, sx * (w / 2 - 0.08), 0.36, d / 2 - 0.08);
      addTo(g, new THREE.BoxGeometry(0.04, 0.04, d - 0.16), M.ironBlack, sx * (w / 2 - 0.08), 0.72, 0);
    }
  }
  // 木のチェア(写真6)
  function woodChair(x, z, rotY = 0, leatherMat = M.leatherDark) {
    const g = grp(x, 0, z, rotY);
    addTo(g, new THREE.BoxGeometry(0.44, 0.06, 0.44), M.chairWood, 0, 0.45, 0);
    addTo(g, new THREE.BoxGeometry(0.42, 0.05, 0.42), leatherMat, 0, 0.49, 0);
    // 背もたれ(木枠 + 革)
    addTo(g, new THREE.BoxGeometry(0.44, 0.4, 0.05), leatherMat, 0, 0.72, -0.2);
    addTo(g, new THREE.BoxGeometry(0.46, 0.06, 0.07), M.chairWood, 0, 0.93, -0.2);
    addTo(g, new THREE.BoxGeometry(0.06, 0.4, 0.07), M.chairWood, -0.2, 0.72, -0.2);
    addTo(g, new THREE.BoxGeometry(0.06, 0.4, 0.07), M.chairWood, 0.2, 0.72, -0.2);
    for (const [dx, dz] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) {
      addTo(g, new THREE.BoxGeometry(0.04, 0.45, 0.04), M.chairWood, dx, 0.22, dz);
    }
  }
  const woodTables = [
    [-15.8, 4.1], [-13.6, 4.1], [-11.4, 4.1],
  ];
  woodTables.forEach(([x, z]) => {
    woodTable(x, z, 1.0, 0.8);
    woodChair(x - 0.55, z, Math.PI / 2);
    woodChair(x + 0.55, z, -Math.PI / 2);
    woodChair(x, z + 0.6, Math.PI);
    cyl(0.045, 0.04, 0.07, 10, M.ceramic, x + 0.15, 0.8, z - 0.1);
  });

  // ============================================================
  // 5. 革のラウンジ(写真2)
  // ============================================================
  function loungeChair(x, z, rotY = 0, leatherMat = M.leatherTan) {
    const g = grp(x, 0, z, rotY);
    // 座面
    addTo(g, new THREE.BoxGeometry(0.72, 0.16, 0.7), leatherMat, 0, 0.44, 0);
    // 背もたれ(傾斜)
    const back = addTo(g, new THREE.BoxGeometry(0.72, 0.64, 0.14), leatherMat, 0, 0.74, -0.31);
    back.rotation.x = -0.18;
    // 背の木枠
    addTo(g, new THREE.BoxGeometry(0.74, 0.06, 0.06), M.chairWood, 0, 1.06, -0.36);
    // 肘掛け(革 + 木)
    for (const sx of [-1, 1]) {
      addTo(g, new THREE.BoxGeometry(0.12, 0.14, 0.66), leatherMat, sx * 0.36, 0.56, 0);
      addTo(g, new THREE.BoxGeometry(0.14, 0.04, 0.68), M.chairWood, sx * 0.36, 0.64, 0);
    }
    // 脚(木、テーパー)
    for (const [dx, dz] of [[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]]) {
      addTo(g, new THREE.CylinderGeometry(0.028, 0.018, 0.4, 8), M.chairWood, dx, 0.2, dz);
    }
  }
  // ラウンジ配置(写真2: 革のクラブチェア)
  loungeChair(-16.2, -2.6, Math.PI / 2, M.leatherTan);
  loungeChair(-16.2, -3.6, Math.PI / 2, M.leather);
  loungeChair(-14.2, -2.6, -Math.PI / 2, M.leatherRed);
  loungeChair(-14.2, -3.6, -Math.PI / 2, M.leatherDark);
  // ローテーブル
  const lowTable = grp(-15.2, 0, -3.1);
  addTo(lowTable, new THREE.CylinderGeometry(0.5, 0.5, 0.05, 20), M.tableTop, 0, 0.5, 0);
  addTo(lowTable, new THREE.CylinderGeometry(0.04, 0.04, 0.5, 8), M.ironBlack, 0, 0.25, 0);
  addTo(lowTable, new THREE.CylinderGeometry(0.3, 0.3, 0.03, 20), M.ironBlack, 0, 0.02, 0);
  // テーブル上のランプ(写真2)
  const lampBase = grp(-15.2, 0.53, -3.1);
  addTo(lampBase, new THREE.CylinderGeometry(0.06, 0.08, 0.2, 10), M.brass, 0, 0.1, 0);
  addTo(lampBase, new THREE.CylinderGeometry(0.16, 0.22, 0.14, 16, 1, true), M.shadeCream, 0, 0.27, 0);
  const lampLight = new THREE.PointLight(0xffc070, 8, 4, 1.8);
  lampLight.position.set(-15.2, CF + 0.9, -3.1);
  scene.add(lampLight);

  // 革のソファ(写真2)
  function sofa(x, z, w = 2.4, rotY = 0, leatherMat = M.leather) {
    const g = grp(x, 0, z, rotY);
    addTo(g, new THREE.BoxGeometry(w, 0.24, 0.88), leatherMat, 0, 0.4, 0);
    addTo(g, new THREE.BoxGeometry(w, 0.58, 0.18), leatherMat, 0, 0.72, -0.35);
    // クッション(座面の分割)
    const seats = Math.round(w / 0.7);
    for (let i = 0; i < seats; i++) {
      const sw = w / seats;
      addTo(g, new THREE.BoxGeometry(sw - 0.04, 0.12, 0.7), leatherMat, -w / 2 + sw / 2 + i * sw, 0.56, 0.02);
    }
    // 背クッション
    for (let i = 0; i < seats; i++) {
      const sw = w / seats;
      addTo(g, new THREE.BoxGeometry(sw - 0.06, 0.4, 0.12), M.leatherDark, -w / 2 + sw / 2 + i * sw, 0.78, -0.24);
    }
    // 肘掛け
    for (const sx of [-1, 1]) {
      addTo(g, new THREE.BoxGeometry(0.16, 0.56, 0.88), leatherMat, sx * (w / 2 - 0.08), 0.5, 0);
    }
    // 脚
    for (const [dx, dz] of [[-w / 2 + 0.18, -0.32], [w / 2 - 0.18, -0.32], [-w / 2 + 0.18, 0.32], [w / 2 - 0.18, 0.32]]) {
      addTo(g, new THREE.CylinderGeometry(0.025, 0.02, 0.3, 8), M.ironBlack, dx, 0.15, dz);
    }
  }
  sofa(-15.8, -4.5, 2.2, 0, M.leather);

  // ============================================================
  // 6. 本棚・ディスプレイ棚(写真3・5・7)
  // ============================================================
  // 本棚(木)
  function bookshelf(x, z, w, h, rotY = 0, shelves = 5) {
    const g = grp(x, 0, z, rotY);
    addTo(g, new THREE.BoxGeometry(w, h, 0.05), M.darkWood, 0, h / 2, -0.16);
    // 側板
    for (const sx of [-1, 1]) {
      addTo(g, new THREE.BoxGeometry(0.06, h, 0.34), M.darkWood, sx * (w / 2 - 0.03), h / 2, 0);
    }
    // 棚板
    for (let i = 0; i <= shelves; i++) {
      addTo(g, new THREE.BoxGeometry(w, 0.04, 0.34), M.darkWood, 0, (i / shelves) * h, 0);
    }
    // 本(テクスチャ面)
    for (let i = 0; i < shelves; i++) {
      const y = (i / shelves) * h + 0.02;
      const bh = h / shelves - 0.08;
      addTo(g, new THREE.BoxGeometry(w - 0.16, bh, 0.22), M.books, 0, y + bh / 2, 0.02);
    }
  }
  bookshelf(-16.5, 1.2, 1.9, 2.8, Math.PI / 2, 5);
  bookshelf(-16.5, 3.0, 1.5, 2.8, Math.PI / 2, 5);
  bookshelf(-16.5, -4.3, 1.5, 2.6, Math.PI / 2, 4);

  // 金属のディスプレイ棚(写真7)
  function ironShelf(x, z, w, h, rotY = 0) {
    const g = grp(x, 0, z, rotY);
    // 枠
    for (const [dx, dz] of [[-w / 2, -0.18], [w / 2, -0.18], [-w / 2, 0.18], [w / 2, 0.18]]) {
      addTo(g, new THREE.BoxGeometry(0.035, h, 0.035), M.ironBlack, dx, h / 2, dz);
    }
    // 横フレーム
    for (const dz of [-0.18, 0.18]) {
      addTo(g, new THREE.BoxGeometry(w, 0.035, 0.035), M.ironBlack, 0, h, dz);
      addTo(g, new THREE.BoxGeometry(w, 0.035, 0.035), M.ironBlack, 0, h * 0.5, dz);
    }
    // 棚板(木)
    for (let i = 0; i < 3; i++) {
      addTo(g, new THREE.BoxGeometry(w, 0.03, 0.36), M.chairWood, 0, 0.35 + i * (h / 3), 0);
    }
    // 植物・壺
    for (let i = 0; i < 3; i++) {
      const y = 0.35 + i * (h / 3) + 0.02;
      addTo(g, new THREE.CylinderGeometry(0.09, 0.07, 0.16, 10), M.concretePot, -w / 2 + 0.35 + i * (w / 3), y + 0.08, 0);
      addTo(g, new THREE.IcosahedronGeometry(0.18, 0), i % 2 ? M.leafA : M.leafC, -w / 2 + 0.35 + i * (w / 3), y + 0.3, 0);
    }
  }
  ironShelf(-9.5, -1.8, 1.7, 2.3, -Math.PI / 2);
  ironShelf(-9.5, 0.0, 1.7, 2.3, -Math.PI / 2);

  // ============================================================
  // 7. 観葉植物(写真3・6)
  // ============================================================
  function bigPlant(x, z, scale = 1, potMat = M.terracotta) {
    // 鉢(テーパー付き、縁)
    const potH = 0.55 * scale, potR = 0.34 * scale;
    cyl(potR, potR * 0.78, potH, 20, potMat, x, potH / 2, z);
    cyl(potR * 1.04, potR * 1.04, 0.06 * scale, 20, potMat, x, potH - 0.02 * scale, z);
    // 土
    cyl(potR * 0.92, potR * 0.92, 0.03 * scale, 20, new THREE.MeshStandardMaterial({ color: 0x241a10, roughness: 1 }), x, potH - 0.03 * scale, z);
    // 小石
    for (let i = 0; i < 5; i++) {
      const st = new THREE.Mesh(new THREE.IcosahedronGeometry(0.03 * scale, 0), new THREE.MeshStandardMaterial({ color: 0x6a6660, roughness: 0.9 }));
      st.position.set(x + (Math.random() - 0.5) * potR * 1.4, CF + potH, z + (Math.random() - 0.5) * potR * 1.4);
      scene.add(st);
    }
    // 幹(根元から枝分かれ)
    const trunkBase = new THREE.Vector3(x, CF + potH - 0.03 * scale, z);
    const trunkH = 1.1 * scale;
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.025 * scale, 0.05 * scale, trunkH, 8), new THREE.MeshStandardMaterial({ color: 0x4a3620, roughness: 0.95 }));
    trunk.position.set(trunkBase.x, trunkBase.y + trunkH / 2, trunkBase.z);
    trunk.castShadow = true;
    scene.add(trunk);
    // 枝(3〜4本)
    const branches = 3 + Math.floor(Math.random() * 2);
    for (let b = 0; b < branches; b++) {
      const ang = (b / branches) * Math.PI * 2 + Math.random() * 0.6;
      const len = (0.7 + Math.random() * 0.5) * scale;
      const bh = trunkBase.y + trunkH * (0.55 + Math.random() * 0.4);
      const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.012 * scale, 0.022 * scale, len, 6), new THREE.MeshStandardMaterial({ color: 0x4a3620, roughness: 0.95 }));
      branch.position.set(trunkBase.x + Math.cos(ang) * len * 0.35, bh + len * 0.35, trunkBase.z + Math.sin(ang) * len * 0.35);
      branch.rotation.z = Math.cos(ang) * 0.7;
      branch.rotation.x = -Math.sin(ang) * 0.7;
      scene.add(branch);
      // 枝先の葉の束
      const tipX = trunkBase.x + Math.cos(ang) * len * 0.7;
      const tipZ = trunkBase.z + Math.sin(ang) * len * 0.7;
      const tipY = bh + len * 0.7;
      addLeafCluster(tipX, tipY, tipZ, scale * 0.85, 14);
    }
    // 頂部の葉
    addLeafCluster(trunkBase.x, trunkBase.y + trunkH + 0.15 * scale, trunkBase.z, scale, 18);
  }

  // 葉の束(個別の葉をランダムな向きで配置)
  function addLeafCluster(cx, cy, cz, scale, count) {
    // 葉は小さめ(6〜11cm)で、中心から放射状に密集させる
    for (let i = 0; i < count; i++) {
      const mat = leafMats[Math.floor(Math.random() * leafMats.length)];
      const leafW = (0.055 + Math.random() * 0.03) * scale;
      const leafH = (0.1 + Math.random() * 0.05) * scale;
      const leaf = new THREE.Mesh(new THREE.PlaneGeometry(leafW, leafH), mat);
      // 中心から一定半径の球面上に配置(内側を詰める)
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(1 - Math.random() * 1.2);
      const r = (0.05 + Math.random() * 0.22) * scale;
      const px = cx + Math.sin(phi) * Math.cos(theta) * r;
      const py = cy + Math.cos(phi) * r * 0.8;
      const pz = cz + Math.sin(phi) * Math.sin(theta) * r;
      leaf.position.set(px, py, pz);
      // 葉の付け根を中心に向け、先端を外へ
      const dirX = px - cx, dirY = py - cy, dirZ = pz - cz;
      const len = Math.hypot(dirX, dirY, dirZ) || 1;
      // 葉の中心を外側へ少しずらし、先端が外を向くように回転
      leaf.lookAt(px + dirX / len * 2, py + dirY / len * 2 + 0.05, pz + dirZ / len * 2);
      leaf.rotateZ((Math.random() - 0.5) * 0.6);
      leaf.castShadow = true;
      scene.add(leaf);
    }
  }
  bigPlant(-16.1, 4.3, 1.15, M.concretePot);
  bigPlant(-9.8, 4.3, 0.95);
  bigPlant(-9.8, -4.4, 1.05, M.concretePot);
  bigPlant(-15.9, 0.0, 0.85);
  bigPlant(-10.1, 3.8, 0.7);

  // 卓上の小植物
  function smallPlant(x, y, z) {
    cyl(0.07, 0.055, 0.11, 12, M.terracotta, x, y + 0.055, z);
    cyl(0.06, 0.06, 0.02, 12, new THREE.MeshStandardMaterial({ color: 0x241a10 }), x, y + 0.11, z);
    for (let i = 0; i < 7; i++) {
      const leaf = new THREE.Mesh(new THREE.PlaneGeometry(0.04, 0.08), leafMats[i % 3]);
      const ang = (i / 7) * Math.PI * 2;
      leaf.position.set(x + Math.cos(ang) * 0.04, y + 0.2 + Math.random() * 0.05, z + Math.sin(ang) * 0.04);
      leaf.lookAt(x + Math.cos(ang) * 2, y + 0.1, z + Math.sin(ang) * 2);
      scene.add(leaf);
    }
  }
  smallPlant(-11.5, 1.1, -8.0);
  smallPlant(-15.0, 0.77, 8.0);

  // ============================================================
  // 8. 照明(写真1・4・5・7)
  // ============================================================
  let pendantCount = 0;
  function pendant(x, z, y, type = 'cone', withLight = true) {
    // コード
    cyl(0.007, 0.007, CEIL + 3.9 - y, 6, M.ironBlack, x, (CEIL + 3.9 + y) / 2, z);
    // 天井の受け座
    cyl(0.06, 0.06, 0.05, 10, M.brass, x, 3.86, z);
    // シェード
    let shade;
    if (type === 'cone') {
      shade = mesh(new THREE.ConeGeometry(0.24, 0.26, 18, 1, true), M.shadeCream, x, y, z, { rotX: Math.PI });
    } else if (type === 'glass') {
      shade = mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.26, 16, 1, true), M.shadeGlass, x, y, z);
    } else if (type === 'dome') {
      shade = mesh(new THREE.SphereGeometry(0.22, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), M.shadeAmber, x, y, z);
    } else if (type === 'bell') {
      shade = mesh(new THREE.CylinderGeometry(0.1, 0.26, 0.22, 16, 1, true), M.shadeCream, x, y, z);
    }
    // 口金
    cyl(0.04, 0.04, 0.08, 10, M.brass, x, y + 0.1, z);
    // 電球
    mesh(new THREE.SphereGeometry(0.055, 12, 10), M.bulb, x, y - 0.05, z);
    if (withLight && pendantCount < 9) {
      const l = new THREE.PointLight(0xffc278, 12, 8, 1.8);
      l.position.set(x, CF + y - 0.15, z);
      scene.add(l);
      pendantCount++;
    }
  }
  // カウンター上(写真1)
  pendant(-15.4, -4.1, CEIL + 2.6, 'cone');
  pendant(-13.0, -4.1, CEIL + 2.55, 'glass');
  pendant(-10.6, -4.1, CEIL + 2.6, 'cone');
  // 中央
  pendant(-13.0, 2.6, CEIL + 2.5, 'bell');
  pendant(-10.6, 0.6, CEIL + 2.55, 'dome');
  pendant(-13.0, -1.4, CEIL + 2.55, 'glass');
  // 窓際
  pendant(-15.8, 4.1, CEIL + 2.5, 'cone');
  pendant(-11.4, 4.1, CEIL + 2.5, 'cone');
  pendant(-13.6, 4.1, CEIL + 2.7, 'bell');

  // 天井のダウンライト(写真5)
  for (let i = 0; i < 6; i++) {
    const x = -15.0 + (i % 3) * 2.0;
    const z = -3.0 + Math.floor(i / 3) * 4.5;
    cyl(0.08, 0.08, 0.06, 12, M.ironBlack, x, 3.9, z);
    cyl(0.06, 0.06, 0.01, 12, M.bulb, x, 3.86, z);
  }

  // ウォールソコン(写真3・4)
  function sconce(x, z, rotY) {
    const g = grp(x, 0, z, rotY);
    addTo(g, new THREE.CylinderGeometry(0.018, 0.018, 0.26, 6), M.brass, 0.13, 0, 0, { rotZ: Math.PI / 2 });
    addTo(g, new THREE.CylinderGeometry(0.06, 0.06, 0.03, 8), M.brass, 0, 0, 0, { rotZ: Math.PI / 2 });
    addTo(g, new THREE.CylinderGeometry(0.1, 0.14, 0.16, 14, 1, true), M.shadeCream, 0.28, 0.06, 0);
    addTo(g, new THREE.SphereGeometry(0.04, 8, 8), M.bulb, 0.28, 0.0, 0);
    g.position.y = CF + 2.2;
  }
  sconce(-16.6, -1.6, 0);
  sconce(-16.6, 2.6, 0);
  sconce(-16.6, 4.2, 0);
  sconce(-9.4, -1.0, Math.PI);

  // ============================================================
  // 9. アート・装飾(写真2・3)
  // ============================================================
  function artFrame(x, y, z, w, h, rotY, bgColor) {
    const g = grp(x, y, z, rotY);
    addTo(g, new THREE.BoxGeometry(w + 0.1, h + 0.1, 0.05), M.darkWood, 0, 0, 0);
    addTo(g, new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ color: bgColor, roughness: 0.9 }), 0, 0, 0.03);
    // 抽象的な人物
    addTo(g, new THREE.PlaneGeometry(w * 0.22, h * 0.62), new THREE.MeshStandardMaterial({ color: 0x2a2622, roughness: 0.8 }), 0, 0.05, 0.035);
    addTo(g, new THREE.CircleGeometry(w * 0.1, 16), new THREE.MeshStandardMaterial({ color: 0x2a2622, roughness: 0.8 }), 0, h * 0.36, 0.035);
  }
  artFrame(-16.58, 2.0, 0.0, 0.75, 1.05, Math.PI / 2, 0xf2ede4);
  artFrame(-16.58, 2.0, -1.0, 0.65, 0.95, Math.PI / 2, 0xeee8dc);
  artFrame(-9.42, 2.1, -4.4, 0.7, 1.0, -Math.PI / 2, 0xf2ede4);

  // 共有ボード(チョークボード、写真3)
  function board(x, y, z, w, h, rotY) {
    const g = grp(x, y, z, rotY);
    addTo(g, new THREE.BoxGeometry(w + 0.12, h + 0.12, 0.06), M.darkWood, 0, 0, 0);
    addTo(g, new THREE.PlaneGeometry(w, h), M.blackboard, 0, 0, 0.04);
    // チョークの走り書き
    for (let i = 0; i < 8; i++) {
      const lw = w * (0.2 + Math.random() * 0.5);
      addTo(g, new THREE.PlaneGeometry(lw, 0.012), M.chalk, -w / 2 + lw / 2 + 0.05 + Math.random() * (w - lw), h * (0.3 - i * 0.08), 0.045);
    }
    // トレイ
    addTo(g, new THREE.BoxGeometry(w + 0.2, 0.03, 0.1), M.darkWood, 0, -h / 2 - 0.1, 0.05);
  }
  board(-10.0, 1.8, -4.7, 1.7, 1.3, 0);

  // 時計(写真4)
  const clock = grp(-13.0, 2.9, -4.8);
  addTo(clock, new THREE.CylinderGeometry(0.22, 0.22, 0.05, 24), M.ironBlack, 0, 0, 0, { rotX: Math.PI / 2 });
  addTo(clock, new THREE.CylinderGeometry(0.19, 0.19, 0.01, 24), new THREE.MeshStandardMaterial({ color: 0xe8e2d4 }), 0, 0, 0.03, { rotX: Math.PI / 2 });
  addTo(clock, new THREE.BoxGeometry(0.015, 0.12, 0.01), M.ironBlack, 0, 0.04, 0.04);
  addTo(clock, new THREE.BoxGeometry(0.015, 0.08, 0.01), M.ironBlack, 0.03, -0.02, 0.04, { rotZ: -0.5 });

  // カウンター背後のメニューボード
  const menuBoard = grp(-13.0, 2.9, -4.75);
  addTo(menuBoard, new THREE.BoxGeometry(3.2, 0.7, 0.04), M.blackboard, 0, 0, 0);
  for (let i = 0; i < 5; i++) {
    addTo(menuBoard, new THREE.PlaneGeometry(0.4 + Math.random() * 0.4, 0.02), M.chalk, -1.3 + Math.random() * 2.4, 0.2 - i * 0.1, 0.03);
  }

  // 壁の小さな額(写真6)
  for (let i = 0; i < 3; i++) {
    artFrame(-16.58, 2.0, -3.0 + i * 0.5, 0.35, 0.45, Math.PI / 2, 0xe8e2d4);
  }

  // ============================================================
  // 10. 細かい小物
  // ============================================================
  // カウンターの横の棚(グラス)
  for (let i = 0; i < 6; i++) {
    const x = -15.7 + i * 0.23;
    cyl(0.04, 0.03, 0.12, 10, M.glassCup, x, 2.0, -4.5);
    cyl(0.035, 0.035, 0.005, 10, M.glassCup, x, 1.94, -4.5);
  }
  // フロアランプ(写真2・3)
  function floorLamp(x, z) {
    const g = grp(x, 0, z);
    addTo(g, new THREE.CylinderGeometry(0.18, 0.22, 0.04, 16), M.ironBlack, 0, 0.02, 0);
    addTo(g, new THREE.CylinderGeometry(0.015, 0.015, 1.6, 8), M.brass, 0, 0.8, 0);
    addTo(g, new THREE.CylinderGeometry(0.2, 0.28, 0.22, 16, 1, true), M.shadeCream, 0, 1.65, 0);
    addTo(g, new THREE.SphereGeometry(0.05, 10, 10), M.bulb, 0, 1.6, 0);
    const l = new THREE.PointLight(0xffc070, 10, 5, 1.8);
    l.position.set(x, CF + 1.6, z);
    scene.add(l);
  }
  floorLamp(-15.6, 2.0);
  floorLamp(-9.8, 1.8);

  // ラグ(写真3)
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.4), new THREE.MeshStandardMaterial({ color: 0x5a2a20, roughness: 0.95 }));
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(-15.2, CF + 0.01, -3.1);
  rug.receiveShadow = true;
  scene.add(rug);

  // ============================================================
  // カフェの入口扉(木枠 + ガラスの両開き扉)
  // ============================================================
  const DOOR_X = -13.0, DOOR_Z = 4.9;
  // 扉の枠(左右の柱 + 上部)
  bx(0.12, 2.7, 0.16, M.windowFrame, DOOR_X - 0.72, 1.35, DOOR_Z);
  bx(0.12, 2.7, 0.16, M.windowFrame, DOOR_X + 0.72, 1.35, DOOR_Z);
  bx(1.56, 0.12, 0.16, M.windowFrame, DOOR_X, 2.68, DOOR_Z);
  // 上窓(トランサム)
  bx(1.4, 0.5, 0.03, M.glassPane, DOOR_X, 2.35, DOOR_Z);
  // 左扉(開いた状態)
  const leftDoor = grp(DOOR_X - 0.7, 0, DOOR_Z, -Math.PI * 0.55);
  addTo(leftDoor, new THREE.BoxGeometry(0.62, 2.2, 0.05), M.windowFrame, 0.31, 1.15, 0);
  addTo(leftDoor, new THREE.BoxGeometry(0.46, 1.2, 0.02), M.glassPane, 0.31, 1.4, 0.03);
  addTo(leftDoor, new THREE.BoxGeometry(0.46, 0.5, 0.02), M.glassPane, 0.31, 0.5, 0.03);
  addTo(leftDoor, new THREE.CylinderGeometry(0.018, 0.018, 0.28, 8), M.brass, 0.55, 1.05, 0.06);
  // 右扉(開いた状態)
  const rightDoor = grp(DOOR_X + 0.7, 0, DOOR_Z, Math.PI * 0.55);
  addTo(rightDoor, new THREE.BoxGeometry(0.62, 2.2, 0.05), M.windowFrame, -0.31, 1.15, 0);
  addTo(rightDoor, new THREE.BoxGeometry(0.46, 1.2, 0.02), M.glassPane, -0.31, 1.4, 0.03);
  addTo(rightDoor, new THREE.BoxGeometry(0.46, 0.5, 0.02), M.glassPane, -0.31, 0.5, 0.03);
  addTo(rightDoor, new THREE.CylinderGeometry(0.018, 0.018, 0.28, 8), M.brass, -0.55, 1.05, 0.06);
  // 入口の足元マット
  bx(1.6, 0.02, 0.9, M.ironDark, DOOR_X, 0.02, DOOR_Z + 0.5);
  // 入口の照明(小さいペンダント)
  cyl(0.006, 0.006, 0.8, 6, M.ironBlack, DOOR_X, 3.5, DOOR_Z);
  mesh(new THREE.ConeGeometry(0.16, 0.18, 14, 1, true), M.shadeCream, DOOR_X, 3.1, DOOR_Z, { rotX: Math.PI });
  const doorLight = new THREE.PointLight(0xffd9a0, 8, 5, 1.6);
  doorLight.position.set(DOOR_X, CF + 3.0, DOOR_Z);
  scene.add(doorLight);
  // 入口の看板(OPEN)
  const openSign = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.25), new THREE.MeshStandardMaterial({ color: 0x1a3a2a, emissive: 0x2a7a4a, emissiveIntensity: 0.6 }));
  openSign.position.set(DOOR_X + 0.95, CF + 1.9, DOOR_Z - 0.05);
  scene.add(openSign);

  // 暖炉風のキャンドル(写真3)
  for (let i = 0; i < 3; i++) {
    cyl(0.05, 0.05, 0.12 + i * 0.04, 8, M.ceramic, -11.0 + i * 0.2, 1.1, -8.6);
    cyl(0.04, 0.04, 0.01, 8, M.bulb, -11.0 + i * 0.2, 1.18 + i * 0.04, -8.6);
  }

  // ============================================================
  // 11. 追加ディテール(さらにリアルに)
  // ============================================================

  // --- カウンター上の細かい什器 ---
  // キャッシュトレイ + レシート
  bx(0.25, 0.04, 0.18, M.darkWood, -12.0, 1.12, -7.7);
  bx(0.18, 0.005, 0.12, M.chalk, -12.0, 1.14, -7.7);
  // タンブラー
  for (let i = 0; i < 3; i++) {
    cyl(0.035, 0.035, 0.12, 12, M.glassCup, -15.2 + i * 0.12, 1.16, -7.7);
  }
  // シロップボトル
  for (let i = 0; i < 3; i++) {
    cyl(0.03, 0.035, 0.18, 10, M.glassBottleAmber, -16.0 + i * 0.1, 1.19, -8.3);
    cyl(0.012, 0.015, 0.05, 8, M.brass, -16.0 + i * 0.1, 1.3, -8.3);
  }
  // ドリッパー(コーヒー)
  cyl(0.09, 0.05, 0.12, 12, M.ceramic, -16.2, 1.17, -7.7);
  cyl(0.08, 0.08, 0.04, 12, M.coffee, -16.2, 1.19, -7.7);
  // カップホルダー
  bx(0.3, 0.02, 0.15, M.darkWood, -13.8, 1.13, -7.8);

  // --- 天井の配管・ダクト(写真2・5・7の打ちっぱなし感) ---
  for (let i = 0; i < 3; i++) {
    const pipeMat = new THREE.MeshStandardMaterial({ color: 0x9a958c, roughness: 0.7, metalness: 0.3 });
    cyl(0.06, 0.06, 19.4, 10, pipeMat, -17.5 + i * 1.6, 3.6, 0, { rotX: Math.PI / 2 });
  }
  // ダクト(四角)
  bx(0.5, 0.35, 19.4, new THREE.MeshStandardMaterial({ color: 0x8a8680, roughness: 0.6, metalness: 0.4 }), -13.2, 3.6, 0);
  // 天井の吊り金具
  for (let i = 0; i < 6; i++) {
    bx(0.03, 0.35, 0.03, M.ironBlack, -17 + (i % 3) * 2.8, 3.7, -6 + Math.floor(i / 3) * 8);
  }

  // --- カウンター下の樽・箱(写真4の雰囲気) ---
  for (let i = 0; i < 3; i++) {
    cyl(0.25, 0.25, 0.5, 14, M.darkWood, -16.0 + i * 0.5, 0.27, -4.5);
    cyl(0.26, 0.26, 0.03, 14, M.brassDark, -16.0 + i * 0.5, 0.35, -4.5);
    cyl(0.26, 0.26, 0.03, 14, M.brassDark, -16.0 + i * 0.5, 0.18, -4.5);
  }
  // 木箱
  bx(0.5, 0.4, 0.4, M.chairWood, -9.8, 0.2, -3.5);
  bx(0.45, 0.35, 0.35, M.darkWood, -9.8, 0.6, -3.5);

  // --- 窓辺のカウンター席(写真4) ---
  bx(3.2, 0.06, 0.45, M.counterTop, -12.4, 1.02, 4.7);
  bx(0.08, 1.0, 0.4, M.ironBlack, -13.9, 0.5, 4.7);
  bx(0.08, 1.0, 0.4, M.ironBlack, -10.9, 0.5, 4.7);
  // 窓辺のスツール
  for (let i = 0; i < 3; i++) {
    const x = -13.4 + i * 0.95;
    cyl(0.18, 0.16, 0.05, 14, M.leatherRed, x, 0.62, 4.4);
    for (const [dx, dz] of [[-0.12, -0.12], [0.12, -0.12], [-0.12, 0.12], [0.12, 0.12]]) {
      cyl(0.012, 0.012, 0.62, 6, M.chairWood, x + dx, 0.31, 4.4 + dz);
    }
    cyl(0.17, 0.17, 0.03, 14, M.chairWood, x, 0.34, 4.4);
  }
  // 窓辺の小物
  cyl(0.04, 0.035, 0.07, 10, M.ceramic, -13.0, 1.1, 4.7);
  smallPlant(-11.4, 1.06, 4.7);

  // --- 壁の額・ポスター(写真2・6) ---
  function poster(x, y, z, w, h, rotY, color) {
    const g = grp(x, y, z, rotY);
    addTo(g, new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ color, roughness: 0.9 }), 0, 0, 0);
    // 額縁
    addTo(g, new THREE.BoxGeometry(w + 0.04, 0.03, 0.03), M.darkWood, 0, h / 2, 0);
    addTo(g, new THREE.BoxGeometry(w + 0.04, 0.03, 0.03), M.darkWood, 0, -h / 2, 0);
    addTo(g, new THREE.BoxGeometry(0.03, h, 0.03), M.darkWood, -w / 2, 0, 0);
    addTo(g, new THREE.BoxGeometry(0.03, h, 0.03), M.darkWood, w / 2, 0, 0);
    // デザイン
    addTo(g, new THREE.CircleGeometry(w * 0.2, 16), new THREE.MeshStandardMaterial({ color: 0x2a2622 }), 0, h * 0.15, 0.01);
    addTo(g, new THREE.PlaneGeometry(w * 0.4, h * 0.25), new THREE.MeshStandardMaterial({ color: 0x2a2622 }), 0, -h * 0.15, 0.01);
  }
  poster(-16.58, 1.9, 3.2, 0.55, 0.75, Math.PI / 2, 0xf0ebe0);
  poster(-16.58, 2.6, 4.3, 0.45, 0.6, Math.PI / 2, 0xe8e0d4);
  poster(-9.42, 1.8, 1.8, 0.5, 0.7, -Math.PI / 2, 0xf0ebe0);
  poster(-9.42, 2.5, 3.1, 0.4, 0.55, -Math.PI / 2, 0xe8e0d4);

  // --- テーブル上の細かいセッティング(皿・カトラリー・水差し) ---
  function tableSetting(x, z) {
    // 皿
    cyl(0.12, 0.12, 0.012, 20, M.ceramic, x, 0.79, z);
    // カトラリー
    bx(0.012, 0.004, 0.15, M.brass, x + 0.16, 0.78, z);
    bx(0.03, 0.004, 0.08, M.brass, x + 0.16, 0.78, z + 0.1);
    // ナプキン
    bx(0.08, 0.005, 0.1, new THREE.MeshStandardMaterial({ color: 0xd8d0c0 }), x - 0.16, 0.78, z);
    // コップ
    cyl(0.035, 0.03, 0.09, 10, M.glassCup, x + 0.2, 0.82, z - 0.12);
  }
  roundTables.forEach(([x, z]) => {
    tableSetting(x - 0.15, z + 0.1);
    tableSetting(x + 0.15, z + 0.1);
  });
  woodTables.forEach(([x, z]) => {
    tableSetting(x - 0.25, z - 0.05);
    tableSetting(x + 0.25, z - 0.05);
    tableSetting(x, z + 0.25);
  });

  // --- カウンター上のケーキスタンド・皿 ---
  cyl(0.18, 0.18, 0.02, 20, M.ceramic, -11.0, 1.14, -8.2);
  cyl(0.02, 0.02, 0.12, 8, M.brass, -11.0, 1.2, -8.2);
  cyl(0.2, 0.2, 0.015, 20, M.ceramic, -11.0, 1.27, -8.2);
  for (let i = 0; i < 4; i++) {
    cyl(0.05, 0.05, 0.04, 12, new THREE.MeshStandardMaterial({ color: 0xd8a86a }), -11.15 + i * 0.1, 1.3, -8.2);
  }

  // --- スツール・椅子の背に掛けたバッグ(小物) ---
  const bagMat = new THREE.MeshStandardMaterial({ color: 0x3a2a1e, roughness: 0.8 });
  bx(0.2, 0.28, 0.12, bagMat, -16.5, 0.55, -6.8);

  // --- ラウンジエリアのローテーブル上(本・カップ) ---
  bx(0.25, 0.03, 0.18, M.book[0], -16.95, 0.56, -5.4, { rotY: 0.3 });
  bx(0.24, 0.025, 0.17, M.book[1], -16.95, 0.59, -5.4, { rotY: 0.1 });
  cyl(0.04, 0.035, 0.07, 10, M.ceramic, -16.7, 0.56, -5.6);

  // --- 窓のカーテン(写真2の柔らかい光) ---
  for (const x of [-17.6, -10.4]) {
    const curtain = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 3.4, 8, 1, true), new THREE.MeshStandardMaterial({ color: 0xc8b89a, roughness: 0.95, side: THREE.DoubleSide }));
    curtain.position.set(x, CF + 1.9, 9.5);
    curtain.scale.z = 0.4;
    scene.add(curtain);
  }

  // --- エアコンの室内機(写真5・6) ---
  bx(1.0, 0.3, 0.22, new THREE.MeshStandardMaterial({ color: 0xe8e4dc, roughness: 0.6 }), -13.0, 3.55, -4.7);
  bx(0.9, 0.06, 0.02, new THREE.MeshStandardMaterial({ color: 0x8a8680, roughness: 0.8 }), -13.0, 3.45, -4.58);

  // --- 床の小物(バッグ・傘立て) ---
  // 傘立て
  cyl(0.12, 0.12, 0.5, 12, M.ironBlack, -16.0, 0.25, 4.6);
  for (let i = 0; i < 3; i++) {
    cyl(0.015, 0.015, 0.8, 6, M.darkWood, -16.0 + (i - 1) * 0.04, 0.5, 4.6 + (i - 1) * 0.03);
  }
  // ゴミ箱
  cyl(0.15, 0.13, 0.4, 12, M.ironDark, -9.6, 0.2, -4.5);

  // --- カウンター横のメニュースタンド ---
  bx(0.3, 0.45, 0.04, M.blackboard, -13.4, 1.28, 4.6, { rotY: -0.2 });
  bx(0.02, 0.03, 0.3, M.darkWood, -13.4, 1.06, 4.6, { rotY: -0.2 });

  // --- 天井のスピーカー(写真4・6) ---
  for (const [x, z] of [[-14.8, 0], [-11.2, 0]]) {
    bx(0.3, 0.15, 0.3, M.ironBlack, x, 3.85, z);
  }

  // --- 壁の電源・スイッチ ---
  for (const [x, z] of [[-16.6, -4.3], [-9.4, 3.4], [-9.4, -4.0]]) {
    bx(0.08, 0.12, 0.02, M.ceramic, x, 1.2, z);
  }

  // --- 床のカーペットの端(写真3のラグを大きく) ---
  const rug2 = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 3.0), new THREE.MeshStandardMaterial({ color: 0x6a3a2a, roughness: 0.95 }));
  rug2.rotation.x = -Math.PI / 2;
  rug2.position.set(-13.0, CF + 0.008, 2.6);
  rug2.receiveShadow = true;
  scene.add(rug2);

  // --- ラウンジの照明(天井のシャンデリア風、写真2) ---
  const chandelier = grp(-15.2, 3.0, -3.1);
  addTo(chandelier, new THREE.CylinderGeometry(0.015, 0.015, 0.9, 6), M.brass, 0, 0.45, 0);
  addTo(chandelier, new THREE.CylinderGeometry(0.15, 0.15, 0.03, 12), M.brass, 0, 0, 0);
  for (let i = 0; i < 5; i++) {
    const ang = (i / 5) * Math.PI * 2;
    addTo(chandelier, new THREE.CylinderGeometry(0.015, 0.015, 0.4, 6), M.brass, Math.cos(ang) * 0.22, 0.1, Math.sin(ang) * 0.22, { rotZ: Math.cos(ang) * 0.4, rotX: -Math.sin(ang) * 0.4 });
    addTo(chandelier, new THREE.CylinderGeometry(0.07, 0.09, 0.1, 10, 1, true), M.shadeCream, Math.cos(ang) * 0.38, 0.25, Math.sin(ang) * 0.38);
    addTo(chandelier, new THREE.SphereGeometry(0.03, 8, 8), M.bulb, Math.cos(ang) * 0.38, 0.21, Math.sin(ang) * 0.38);
  }
  const chandLight = new THREE.PointLight(0xffc880, 12, 8, 1.8);
  chandLight.position.set(-15.2, CF + 3.2, -3.1);
  scene.add(chandLight);

  // --- カウンター前のメニュー(小さな立て看板) ---
  bx(0.5, 0.7, 0.05, M.blackboard, -13.0, 0.4, -3.3, { rotY: 0.15 });
  bx(0.02, 0.6, 0.3, M.darkWood, -13.0, 0.35, -3.3, { rotY: 0.15 });
  for (let i = 0; i < 4; i++) {
    bx(0.3, 0.012, 0.002, M.chalk, -13.0, 0.55 - i * 0.08, -3.32, { rotY: 0.15 });
  }

  // ============================================================
  // 12. 反対側(カウンターと逆側)の明るさを補う照明
  // ============================================================
  // 中央〜手前側に均一に光を置く
  const fillPositions = [
    [-15.0, 3.0, 1.0], [-13.0, 3.0, 1.0], [-11.0, 3.0, 1.0],
    [-15.0, 3.0, 3.2], [-13.0, 3.0, 3.2], [-11.0, 3.0, 3.2],
    [-15.0, 3.0, -1.0], [-11.0, 3.0, -1.0],
    [-13.0, 3.0, 4.3],
  ];
  fillPositions.forEach(([x, y, z]) => {
    const l = new THREE.PointLight(0xffe0c0, 7, 9, 1.6);
    l.position.set(x, CF + y, z);
    scene.add(l);
  });
  // 天井面を光らせる(拡散光の代わり)
  const glowCeil = new THREE.Mesh(
    new THREE.PlaneGeometry(7.1, 9.6),
    new THREE.MeshBasicMaterial({ color: 0x3a3020, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false })
  );
  glowCeil.rotation.x = Math.PI / 2;
  glowCeil.position.set(-13, CF + 3.97, 0);
  scene.add(glowCeil);
};
