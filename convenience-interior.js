// ============================================================
// コンビニ内装(作り込み版)
// 参考写真:
//  1) 白い天井 + 蛍光灯 + 奥のレジカウンター + タバコ棚 + ホットスナックケース + POP
//  2) 商品棚の通路(左: 菓子・洗剤、右: カップ麺) + 白い床の反射
//  3) 冷蔵ケース + おにぎり什器 + 吊り下げPOP + 白い天井
// ビルB: x=8.5..17.5, z=-7.5..7.5 (9m × 15m)
// ============================================================

window.buildConvenienceInterior = function buildConvenienceInterior(THREE, parent, addText) {
  const scene = new THREE.Group();
  parent.add(scene);

  // ============================================================
  // テクスチャ生成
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

  // 白いタイル床
  function makeTileTexture() {
    return canvasTex(256, 256, (ctx, W, H) => {
      ctx.fillStyle = '#e8e8e4';
      ctx.fillRect(0, 0, W, H);
      const n = 4;
      const s = W / n;
      for (let y = 0; y < n; y++) {
        for (let x = 0; x < n; x++) {
          const g = 224 + Math.random() * 20;
          ctx.fillStyle = `rgb(${g},${g},${g - 2})`;
          ctx.fillRect(x * s + 1, y * s + 1, s - 2, s - 2);
        }
      }
      ctx.strokeStyle = '#c8c8c4';
      ctx.lineWidth = 1.5;
      for (let i = 0; i <= n; i++) {
        ctx.beginPath(); ctx.moveTo(i * s, 0); ctx.lineTo(i * s, H); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i * s); ctx.lineTo(W, i * s); ctx.stroke();
      }
    });
  }

  // 商品棚(色とりどりの商品を並べた板)
  function makeShelfTexture(theme) {
    return canvasTex(512, 512, (ctx, W, H) => {
      ctx.fillStyle = '#f0f0ec';
      ctx.fillRect(0, 0, W, H);
      const palettes = {
        snacks: ['#e85a2a', '#f0c020', '#3a7ae0', '#e83a6a', '#2ab05a', '#f08030', '#8a3ae0'],
        drinks: ['#2a7ae0', '#e83a3a', '#2ab08a', '#f0c020', '#8a5a2a', '#3a3a3a'],
        cupnoodle: ['#e8c020', '#e83a2a', '#f0f0e8', '#3a7a2a', '#e85a8a'],
        frozen: ['#c8e8f0', '#a8d8e8', '#e8e8f0', '#d8e8c8'],
        goods: ['#e8e0d0', '#c8d8e8', '#f0c8d8', '#d8e8d0', '#e8d8c0'],
      };
      const pal = palettes[theme] || palettes.snacks;
      // 棚を4段
      const rows = 4;
      for (let r = 0; r < rows; r++) {
        const y0 = (r / rows) * H;
        const rowH = H / rows;
        // 棚板
        ctx.fillStyle = '#d8d8d4';
        ctx.fillRect(0, y0 + rowH - 6, W, 6);
        // 商品(ランダムな箱)
        let x = 4;
        while (x < W - 10) {
          const bw = 18 + Math.random() * 26;
          const bh = rowH * (0.5 + Math.random() * 0.35);
          const col = pal[Math.floor(Math.random() * pal.length)];
          ctx.fillStyle = col;
          ctx.fillRect(x, y0 + rowH - 8 - bh, bw - 2, bh);
          // ラベル
          ctx.fillStyle = 'rgba(255,255,255,0.85)';
          ctx.fillRect(x + 2, y0 + rowH - 8 - bh * 0.55, bw - 6, bh * 0.22);
          ctx.fillStyle = col;
          ctx.fillRect(x + 3, y0 + rowH - 8 - bh * 0.5, bw - 8, 2);
          x += bw + 1;
        }
      }
    });
  }

  // カップ麺(円柱の蓋)
  function makeCupNoodleTexture() {
    return canvasTex(128, 128, (ctx, W, H) => {
      ctx.fillStyle = '#f0e8d0';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#e83a2a';
      ctx.fillRect(0, 0, W, 26);
      ctx.fillStyle = '#f0c020';
      ctx.beginPath();
      ctx.arc(W / 2, H * 0.5, W * 0.26, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#c8a020';
      ctx.beginPath();
      ctx.arc(W / 2, H * 0.5, W * 0.16, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  // POP(値札)
  function makePopTexture() {
    return canvasTex(128, 128, (ctx, W, H) => {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#e83a2a';
      ctx.fillRect(0, 0, W, 30);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 22px sans-serif';
      ctx.fillText('2', 30, 24);
      ctx.fillStyle = '#e83a2a';
      ctx.font = 'bold 60px sans-serif';
      ctx.fillText('円', 40, 100);
    });
  }

  const texTile = makeTileTexture();
  const texSnacks = makeShelfTexture('snacks');
  const texDrinks = makeShelfTexture('drinks');
  const texCup = makeShelfTexture('cupnoodle');
  const texFrozen = makeShelfTexture('frozen');
  const texGoods = makeShelfTexture('goods');
  const texCupNoodle = makeCupNoodleTexture();
  const texPop = makePopTexture();

  function tiledMat(tex, rx, ry, opts = {}) {
    const t = tex.clone();
    t.needsUpdate = true;
    t.repeat.set(rx, ry);
    return new THREE.MeshStandardMaterial(Object.assign({ map: t, roughness: 0.7, metalness: 0.02 }, opts));
  }

  // ============================================================
  // マテリアル
  // ============================================================
  const M = {
    floor: tiledMat(texTile, 4, 7, { roughness: 0.15, metalness: 0.15, color: 0xffffff }),
    ceiling: new THREE.MeshStandardMaterial({ color: 0xf8f8f6, roughness: 0.9 }),
    wall: new THREE.MeshStandardMaterial({ color: 0xf2f2ee, roughness: 0.9 }),
    wallLower: new THREE.MeshStandardMaterial({ color: 0x8a8a88, roughness: 0.85 }),
    shelfFrame: new THREE.MeshStandardMaterial({ color: 0xe8e8e4, roughness: 0.5, metalness: 0.3 }),
    shelfWhite: new THREE.MeshStandardMaterial({ color: 0xf4f4f0, roughness: 0.6 }),
    shelfRed: new THREE.MeshStandardMaterial({ color: 0xd8342a, roughness: 0.6 }),
    counterWood: new THREE.MeshStandardMaterial({ color: 0x4a3a2c, roughness: 0.45, metalness: 0.05 }),
    counterTop: new THREE.MeshStandardMaterial({ color: 0xf0eee8, roughness: 0.25 }),
    register: new THREE.MeshStandardMaterial({ color: 0x2a2a2e, roughness: 0.4, metalness: 0.3 }),
    registerScreen: new THREE.MeshStandardMaterial({ color: 0x9fd4ff, emissive: 0x4fa8ff, emissiveIntensity: 0.8 }),
    fluoro: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 2.5 }),
    fluoroHousing: new THREE.MeshStandardMaterial({ color: 0xe8e8e6, roughness: 0.5 }),
    glass: new THREE.MeshStandardMaterial({ color: 0xd8ecf4, transparent: true, opacity: 0.12, roughness: 0.02, metalness: 0.2, side: THREE.DoubleSide }),
    fridgeGlass: new THREE.MeshStandardMaterial({ color: 0xc8e8f0, transparent: true, opacity: 0.18, roughness: 0.02, metalness: 0.3, side: THREE.DoubleSide }),
    fridgeInner: new THREE.MeshStandardMaterial({ color: 0xe8f8ff, emissive: 0xbfe8ff, emissiveIntensity: 0.7 }),
    black: new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.6 }),
    metal: new THREE.MeshStandardMaterial({ color: 0xa8a8a8, roughness: 0.3, metalness: 0.8 }),
    orange: new THREE.MeshStandardMaterial({ color: 0xe86020, roughness: 0.6 }),
    green: new THREE.MeshStandardMaterial({ color: 0x1a7a4a, roughness: 0.6 }),
    wood: new THREE.MeshStandardMaterial({ color: 0x6a4a30, roughness: 0.7 }),
    snacksTex: new THREE.MeshStandardMaterial({ map: texSnacks, roughness: 0.8 }),
    drinksTex: new THREE.MeshStandardMaterial({ map: texDrinks, roughness: 0.7 }),
    cupTex: new THREE.MeshStandardMaterial({ map: texCup, roughness: 0.8 }),
    frozenTex: new THREE.MeshStandardMaterial({ map: texFrozen, roughness: 0.5 }),
    goodsTex: new THREE.MeshStandardMaterial({ map: texGoods, roughness: 0.8 }),
    cupNoodleTex: new THREE.MeshStandardMaterial({ map: texCupNoodle, roughness: 0.7 }),
    popTex: new THREE.MeshStandardMaterial({ map: texPop, roughness: 0.9, side: THREE.DoubleSide }),
    warmLight: new THREE.MeshStandardMaterial({ color: 0xffe0a0, emissive: 0xffb060, emissiveIntensity: 1.0 }),
    hotFood: new THREE.MeshStandardMaterial({ color: 0xd8a050, roughness: 0.6 }),
  };

  // ============================================================
  // 配置ヘルパー
  // ============================================================
  const CF = 0.05;
  const CEIL = 4.0;
  const X0 = 8.5, X1 = 17.5; // 内壁
  const Z0 = -7.5, Z1 = 7.5;
  const CX = (X0 + X1) / 2;

  function mesh(geo, mat, x, y, z, opts = {}) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, CF + y, z);
    if (opts.rotY) m.rotation.y = opts.rotY;
    if (opts.rotX) m.rotation.x = opts.rotX;
    if (opts.rotZ) m.rotation.z = opts.rotZ;
    m.castShadow = opts.cast !== false;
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
  // 白いタイル床(光沢あり)
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, Z1 - Z0), M.floor);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(CX, CF + 0.002, 0);
  floor.receiveShadow = true;
  scene.add(floor);

  // 天井(白)
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, Z1 - Z0), M.ceiling);
  ceil.rotation.x = Math.PI / 2;
  ceil.position.set(CX, CF + 3.98, 0);
  scene.add(ceil);

  // 壁(白)
  bx(X1 - X0, 3.9, 0.16, M.wall, CX, 1.95, Z0 + 0.08);
  bx(0.16, 3.9, Z1 - Z0, M.wall, X0 + 0.08, 1.95, 0);
  bx(0.16, 3.9, Z1 - Z0, M.wall, X1 - 0.08, 1.95, 0);
  // 腰壁(グレー)
  bx(X1 - X0, 0.9, 0.02, M.wallLower, CX, 0.45, Z0 + 0.17);
  bx(0.02, 0.9, Z1 - Z0, M.wallLower, X0 + 0.17, 0.45, 0);
  bx(0.02, 0.9, Z1 - Z0, M.wallLower, X1 - 0.17, 0.45, 0);

  // 前面ガラス + 自動ドア
  bx(X1 - X0 - 1, 3.9, 0.03, M.glass, CX, 1.95, Z1 - 0.06);
  bx(2.2, 2.7, 0.06, M.glass, CX, 1.35, Z1 - 0.08);
  // ドア枠
  bx(2.4, 0.08, 0.12, M.metal, CX, 2.75, Z1 - 0.08);
  bx(0.08, 2.7, 0.12, M.metal, CX - 1.2, 1.35, Z1 - 0.08);
  bx(0.08, 2.7, 0.12, M.metal, CX + 1.2, 1.35, Z1 - 0.08);
  // 自動ドアのセンサー
  bx(0.6, 0.12, 0.15, M.black, CX, 2.85, Z1 - 0.25);

  // ============================================================
  // 2. 天井の蛍光灯(写真1・2・3: 直管LED)
  // ============================================================
  function ceilingLight(x, z, len = 2.6, rotY = 0) {
    // 器具
    bx(0.14, 0.06, len, M.fluoroHousing, x, 3.9, z, { rotY });
    // 発光部
    bx(0.1, 0.03, len - 0.1, M.fluoro, x, 3.86, z, { rotY, cast: false });
    // 実ライト
    const l = new THREE.PointLight(0xf4f8ff, 12, 9, 1.8);
    l.position.set(x, CF + 3.5, z);
    scene.add(l);
  }
  // 格子状に配置
  for (let iz = 0; iz < 3; iz++) {
    for (let ix = 0; ix < 2; ix++) {
      ceilingLight(X0 + 2.6 + ix * 4.2, Z0 + 2.5 + iz * 5.0);
    }
  }
  // レジ上は明るめに
  const regLight = new THREE.PointLight(0xffffff, 14, 10, 1.6);
  regLight.position.set(X0 + 2.4, CF + 3.4, Z0 + 3.0);
  scene.add(regLight);

  // 天井の配管・ダクト(写真1)
  bx(0.25, 0.2, Z1 - Z0 - 0.5, M.metal, X0 + 1.2, 3.75, 0);
  bx(0.18, 0.18, Z1 - Z0 - 0.5, M.metal, X1 - 1.0, 3.78, 0);

  // ============================================================
  // 3. レジカウンター(写真1: 奥側)
  // ============================================================
  // カウンター本体(木のダークブラウン)
  bx(6.0, 1.0, 0.9, M.counterWood, X0 + 3.6, 0.5, Z0 + 1.4);
  // カウンター天板(白)
  bx(6.1, 0.06, 1.0, M.counterTop, X0 + 3.6, 1.03, Z0 + 1.4);
  // 前面の木パネル
  bx(6.0, 0.9, 0.05, M.counterWood, X0 + 3.6, 0.5, Z0 + 1.88);
  // カウンター背の棚
  bx(6.0, 0.05, 0.4, M.shelfFrame, X0 + 3.6, 1.9, Z0 + 1.1);
  bx(6.0, 0.05, 0.4, M.shelfFrame, X0 + 3.6, 2.3, Z0 + 1.1);
  // タバコ棚(写真1: 色とりどりの箱)
  const tobaccoTex = makeShelfTexture('goods');
  const tobaccoMat = new THREE.MeshStandardMaterial({ map: tobaccoTex, roughness: 0.8 });
  bx(3.4, 1.6, 0.12, tobaccoMat, X0 + 2.2, 2.4, Z0 + 1.0);
  // タバコ棚の枠
  bx(3.5, 0.05, 0.2, M.black, X0 + 2.2, 3.2, Z0 + 1.0);
  bx(3.5, 0.05, 0.2, M.black, X0 + 2.2, 1.6, Z0 + 1.0);

  // レジ(POS)
  function register(x, z) {
    const g = grp(x, 0, z);
    // 台
    addTo(g, new THREE.BoxGeometry(0.5, 0.15, 0.45), M.register, 0, 1.13, 0);
    // ディスプレイ(客側)
    const disp = addTo(g, new THREE.BoxGeometry(0.36, 0.28, 0.04), M.register, 0, 1.32, 0.12);
    disp.rotation.x = -0.35;
    addTo(g, new THREE.PlaneGeometry(0.3, 0.22), M.registerScreen, 0, 1.33, 0.145);
    // 店員側ディスプレイ
    addTo(g, new THREE.BoxGeometry(0.28, 0.2, 0.03), M.register, 0, 1.28, -0.18, { rotX: 0.3 });
    // バーコードリーダー
    addTo(g, new THREE.BoxGeometry(0.18, 0.06, 0.14), M.black, -0.28, 1.1, 0);
    // レシートプリンタ
    addTo(g, new THREE.BoxGeometry(0.18, 0.14, 0.18), M.black, 0.28, 1.08, -0.05);
  }
  register(X0 + 2.0, Z0 + 1.35);
  register(X0 + 3.4, Z0 + 1.35);

  // 釣り銭・小物
  bx(0.2, 0.08, 0.25, M.black, X0 + 2.7, 1.1, Z0 + 1.5);
  bx(0.3, 0.02, 0.4, M.metal, X0 + 1.6, 1.07, Z0 + 1.6);

  // ホットスナックケース(写真1: ガラスケース)
  const hotCase = grp(X0 + 5.0, 1.05, Z0 + 1.4);
  addTo(hotCase, new THREE.BoxGeometry(0.9, 0.5, 0.6), M.glass, 0, 0.25, 0);
  addTo(hotCase, new THREE.BoxGeometry(0.85, 0.03, 0.55), M.metal, 0, 0.02, 0);
  // 中の唐揚げ・フライドチキン
  for (let i = 0; i < 8; i++) {
    const food = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), M.hotFood);
    food.position.set(-0.3 + (i % 4) * 0.2, 0.06 + Math.floor(i / 4) * 0.12, -0.1 + (i % 2) * 0.2);
    food.scale.y = 0.7;
    hotCase.add(food);
  }
  // ケースの照明
  addTo(hotCase, new THREE.BoxGeometry(0.85, 0.02, 0.05), M.warmLight, 0, 0.48, 0.28);
  const hotLight = new THREE.PointLight(0xffb060, 4, 2, 2);
  hotLight.position.set(X0 + 5.0, CF + 1.4, Z0 + 1.4);
  scene.add(hotLight);

  // レジ横のカゴ・袋
  for (let i = 0; i < 3; i++) {
    bx(0.4, 0.25, 0.3, M.orange, X0 + 5.6, 1.15 + i * 0.02, Z0 + 1.2);
  }
  // レジ横のチラシ・POP
  bx(0.3, 0.4, 0.02, M.popTex, X0 + 6.0, 1.3, Z0 + 1.85, { rotY: -0.1 });

  // ============================================================
  // 4. 商品棚の通路(写真2)
  // ============================================================
  // 棚ユニット(写真2: 両側の棚)
  function gondola(x, z, len, rotY, texFront, texBack) {
    const g = grp(x, 0, z, rotY);
    // 背板
    addTo(g, new THREE.BoxGeometry(len, 1.8, 0.08), M.shelfWhite, 0, 0.9, 0);
    // 棚板(4段 × 両面)
    for (let i = 0; i < 5; i++) {
      const y = 0.25 + i * 0.4;
      addTo(g, new THREE.BoxGeometry(len, 0.04, 0.42), M.shelfWhite, 0, y, 0.22);
      addTo(g, new THREE.BoxGeometry(len, 0.04, 0.42), M.shelfWhite, 0, y, -0.22);
    }
    // 商品(テクスチャ面)
    for (let i = 0; i < 4; i++) {
      const y = 0.27 + i * 0.4;
      addTo(g, new THREE.PlaneGeometry(len - 0.1, 0.34), texFront, 0, y + 0.17, 0.44);
      addTo(g, new THREE.PlaneGeometry(len - 0.1, 0.34), texBack, 0, y + 0.17, -0.44, { rotY: Math.PI });
    }
    // 棚の値札(赤)
    addTo(g, new THREE.BoxGeometry(len, 0.04, 0.02), M.shelfRed, 0, 1.8, 0.46);
    // 脚
    addTo(g, new THREE.BoxGeometry(len, 0.1, 0.4), M.shelfFrame, 0, 0.05, 0);
  }
  // 中央の通路を作るように2列配置
  gondola(X0 + 2.2, -1.0, 5.0, 0, M.snacksTex, M.drinksTex);
  gondola(X0 + 2.2, 4.0, 3.5, 0, M.goodsTex, M.snacksTex);
  gondola(X1 - 2.2, -1.0, 5.0, 0, M.cupTex, M.drinksTex);
  gondola(X1 - 2.2, 4.0, 3.5, 0, M.frozenTex, M.goodsTex);
  // 奥の壁面棚(写真2の奥)
  gondola(X0 + 2.2, Z0 + 2.2, 3.0, Math.PI / 2, M.goodsTex, M.snacksTex);

  // カップ麺の山(写真2: 右側の棚)
  function cupNoodleStack(x, z, cols, rows, depth) {
    for (let d = 0; d < depth; d++) {
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.045, 0.11, 10), M.cupNoodleTex);
          cup.position.set(x + c * 0.12, CF + 0.3 + r * 0.12, z + d * 0.13);
          scene.add(cup);
        }
      }
    }
  }
  cupNoodleStack(X1 - 3.6, -3.2, 4, 3, 2);
  cupNoodleStack(X1 - 3.6, -1.0, 4, 3, 2);

  // ============================================================
  // 5. 冷蔵ケース(写真1・3)
  // ============================================================
  // 壁面の冷蔵ケース(奥壁)
  function fridgeWall(x0, z, len) {
    // 筐体
    bx(len, 2.2, 0.7, M.shelfWhite, x0 + len / 2, 1.1, z);
    // 内部の光
    bx(len - 0.2, 1.8, 0.02, M.fridgeInner, x0 + len / 2, 1.1, z + 0.36, { cast: false });
    // 商品(テクスチャ)
    bx(len - 0.2, 1.7, 0.02, M.drinksTex, x0 + len / 2, 1.05, z + 0.38);
    // ガラス扉
    bx(len - 0.1, 2.0, 0.02, M.fridgeGlass, x0 + len / 2, 1.1, z + 0.4);
    // 扉の枠
    for (let i = 0; i <= 3; i++) {
      bx(0.05, 2.0, 0.05, M.metal, x0 + (len / 3) * i, 1.1, z + 0.41);
    }
    // 取っ手
    for (let i = 0; i < 3; i++) {
      bx(0.03, 0.3, 0.04, M.metal, x0 + (len / 3) * (i + 0.9), 1.2, z + 0.44);
    }
    // 上部のPOP
    bx(len, 0.3, 0.05, M.shelfRed, x0 + len / 2, 2.35, z + 0.35);
  }
  fridgeWall(X0 + 1.0, Z0 + 0.5, 3.0);
  fridgeWall(X0 + 4.2, Z0 + 0.5, 3.0);

  // 冷蔵ケースの照明
  const fridgeLight = new THREE.PointLight(0xc8e8ff, 10, 6, 1.5);
  fridgeLight.position.set(X0 + 2.5, CF + 1.6, Z0 + 1.2);
  scene.add(fridgeLight);

  // 島型の冷凍ケース(写真3: 手前の白いケース)
  function islandFreezer(x, z, w, d) {
    bx(w, 0.8, d, M.shelfWhite, x, 0.4, z);
    bx(w - 0.1, 0.04, d - 0.1, M.frozenTex, x, 0.81, z);
    // ガラス蓋
    bx(w - 0.1, 0.3, 0.02, M.fridgeGlass, x, 1.0, z - d / 2 + 0.05);
    bx(w - 0.1, 0.3, 0.02, M.fridgeGlass, x, 1.0, z + d / 2 - 0.05);
    // 上部の枠
    bx(w, 0.05, d, M.shelfFrame, x, 1.18, z);
  }
  islandFreezer(X0 + 4.5, 5.0, 3.0, 1.2);
  islandFreezer(X1 - 4.5, 5.0, 2.5, 1.2);

  // ============================================================
  // 6. おにぎり・弁当什器(写真3)
  // ============================================================
  // おにぎり什器(白い棚)
  function onigiriRack(x, z) {
    bx(1.4, 1.4, 0.5, M.shelfWhite, x, 0.7, z);
    // 棚板
    for (let i = 0; i < 4; i++) {
      bx(1.35, 0.03, 0.48, M.shelfWhite, x, 0.3 + i * 0.35, z);
    }
    // おにぎり(三角)
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 5; j++) {
        const onigiri = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.1, 3), new THREE.MeshStandardMaterial({ color: 0xf0f0e8, roughness: 0.6 }));
        onigiri.position.set(x - 0.55 + j * 0.27, CF + 0.36 + i * 0.35, z);
        onigiri.rotation.y = Math.PI / 6;
        scene.add(onigiri);
        // 海苔
        const nori = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.07), M.black);
        nori.position.set(x - 0.55 + j * 0.27, CF + 0.33 + i * 0.35, z);
        scene.add(nori);
      }
    }
  }
  onigiriRack(X0 + 1.2, 2.5);

  // 弁当・パンの棚(写真3: 奥の棚)
  function bentoRack(x, z, w) {
    bx(w, 1.6, 0.6, M.shelfWhite, x, 0.8, z);
    for (let i = 0; i < 4; i++) {
      bx(w - 0.05, 0.03, 0.58, M.shelfWhite, x, 0.35 + i * 0.38, z);
      // 弁当(色とりどりの箱)
      for (let j = 0; j < Math.floor(w / 0.25); j++) {
        const col = new THREE.Color().setHSL(Math.random() * 0.15 + 0.05, 0.6, 0.55);
        bx(0.2, 0.08, 0.2, new THREE.MeshStandardMaterial({ color: col }), x - w / 2 + 0.15 + j * 0.25, CF + 0.42 + i * 0.38, z);
      }
    }
  }
  bentoRack(X0 + 3.0, Z0 + 2.6, 2.4);
  bentoRack(X1 - 3.0, Z0 + 2.6, 2.4);

  // ============================================================
  // 7. 吊り下げPOP・看板(写真3)
  // ============================================================
  // 「2」の吊りPOP
  for (let i = 0; i < 6; i++) {
    const x = X0 + 1.5 + i * 1.4;
    const z = Z0 + 4.5;
    // 吊り下げワイヤー
    cyl(0.003, 0.003, 1.2, 4, M.metal, x, 3.3, z);
    // POP
    const pop = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 0.35), M.popTex);
    pop.position.set(x, CF + 2.6, z);
    scene.add(pop);
    // 裏面
    const popBack = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 0.35), M.popTex);
    popBack.position.set(x, CF + 2.6, z - 0.01);
    popBack.rotation.y = Math.PI;
    scene.add(popBack);
  }

  // セブンイレブン風のロゴ看板(写真1)
  bx(0.6, 1.6, 0.06, M.black, X0 + 1.3, 2.9, Z0 + 1.9);
  bx(0.5, 0.5, 0.02, new THREE.MeshStandardMaterial({ color: 0x1a7a4a }), X0 + 1.3, 3.4, Z0 + 1.94);
  bx(0.5, 0.3, 0.02, new THREE.MeshStandardMaterial({ color: 0xe83a2a }), X0 + 1.3, 2.9, Z0 + 1.94);

  // ============================================================
  // 8. レジ横の細かい什器
  // ============================================================
  // 電子レンジ(写真1)
  bx(0.55, 0.35, 0.4, new THREE.MeshStandardMaterial({ color: 0xd8d8d4, roughness: 0.5 }), X0 + 0.5, 1.2, Z0 + 1.0);
  bx(0.35, 0.22, 0.01, new THREE.MeshStandardMaterial({ color: 0x2a2a2a }), X0 + 0.5, 1.2, Z0 + 1.21);
  bx(0.45, 0.02, 0.35, M.shelfWhite, X0 + 0.5, 1.03, Z0 + 1.0);

  // コーヒーマシン
  bx(0.4, 0.6, 0.35, M.black, X0 + 1.0, 1.35, Z0 + 0.8);
  bx(0.3, 0.1, 0.25, M.metal, X0 + 1.0, 1.1, Z0 + 0.8);
  for (let i = 0; i < 3; i++) {
    cyl(0.03, 0.03, 0.08, 8, M.metal, X0 + 0.9 + i * 0.1, 1.12, Z0 + 0.95);
  }

  // ATM(写真1の右側)
  bx(0.6, 1.5, 0.5, new THREE.MeshStandardMaterial({ color: 0xe8e8e4, roughness: 0.4 }), X1 - 0.8, 0.75, Z0 + 1.4);
  bx(0.4, 0.3, 0.01, new THREE.MeshStandardMaterial({ color: 0x9fd4ff, emissive: 0x4fa8ff, emissiveIntensity: 0.5 }), X1 - 0.8, 1.1, Z0 + 1.66);

  // ゴミ箱(写真3のオレンジ)
  for (let i = 0; i < 3; i++) {
    const bin = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 0.6, 12), M.orange);
    bin.position.set(X1 - 2.0 + i * 0.36, CF + 0.3, 3.0);
    scene.add(bin);
    // 上部の穴
    const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.02, 12), M.black);
    hole.position.set(X1 - 2.0 + i * 0.36, CF + 0.61, 3.0);
    scene.add(hole);
  }

  // ============================================================
  // 9. 床の細かい汚れ・反射(白い床)
  // ============================================================
  // 床の案内矢印(写真1の床)
  for (let i = 0; i < 2; i++) {
    const arrow = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.5), new THREE.MeshStandardMaterial({ color: 0x3a3a3a, roughness: 0.8 }));
    arrow.rotation.x = -Math.PI / 2;
    arrow.position.set(CX + (i - 0.5) * 0.8, CF + 0.01, 5.5);
    scene.add(arrow);
  }

  // レジ前の行列ライン(テープ)
  for (let i = 0; i < 3; i++) {
    bx(0.02, 0.002, 1.2, new THREE.MeshStandardMaterial({ color: 0x1a7a4a, roughness: 0.9 }), X0 + 2.0 + i * 0.6, 0.01, Z0 + 2.8);
  }

  // ============================================================
  // 10. 入口付近の什器
  // ============================================================
  // 入口の傘立て
  cyl(0.12, 0.12, 0.5, 12, M.metal, CX - 2.0, 0.25, Z1 - 0.6);
  for (let i = 0; i < 3; i++) {
    cyl(0.015, 0.015, 0.8, 6, M.black, CX - 2.0 + (i - 1) * 0.04, 0.5, Z1 - 0.6 + (i - 1) * 0.03);
  }
  // 入り口のマット
  bx(2.4, 0.02, 1.0, new THREE.MeshStandardMaterial({ color: 0x3a3a3a, roughness: 0.95 }), CX, 0.01, Z1 - 0.8);

  // 雑誌・マンガ棚(入口横)
  function magazineRack(x, z, rotY) {
    const g = grp(x, 0, z, rotY);
    addTo(g, new THREE.BoxGeometry(1.6, 1.6, 0.35), M.shelfWhite, 0, 0.8, 0);
    for (let i = 0; i < 3; i++) {
      addTo(g, new THREE.BoxGeometry(1.55, 0.03, 0.33), M.shelfWhite, 0, 0.3 + i * 0.45, 0);
      for (let j = 0; j < 7; j++) {
        const col = new THREE.Color().setHSL(Math.random(), 0.6, 0.6);
        addTo(g, new THREE.BoxGeometry(0.18, 0.3, 0.02), new THREE.MeshStandardMaterial({ color: col }), -0.65 + j * 0.21, 0.45 + i * 0.45, 0.19);
      }
    }
  }
  magazineRack(X1 - 1.0, 6.5, 0);

  // ============================================================
  // 11. ホットスナック・惣菜の什器(写真3の奥)
  // ============================================================
  // 惣菜棚
  bx(2.5, 1.5, 0.6, M.shelfWhite, X0 + 6.0, 0.75, Z0 + 2.8);
  for (let i = 0; i < 3; i++) {
    bx(2.45, 0.03, 0.58, M.shelfWhite, X0 + 6.0, 0.4 + i * 0.45, Z0 + 2.8);
    for (let j = 0; j < 9; j++) {
      const col = new THREE.Color().setHSL(Math.random() * 0.12 + 0.04, 0.5, 0.55);
      bx(0.2, 0.06, 0.2, new THREE.MeshStandardMaterial({ color: col }), X0 + 4.9 + j * 0.25, CF + 0.47 + i * 0.45, Z0 + 2.8);
    }
  }
  // ホットスナックの照明
  const hotLight2 = new THREE.PointLight(0xffc070, 6, 4, 2);
  hotLight2.position.set(X0 + 6.0, CF + 1.8, Z0 + 2.8);
  scene.add(hotLight2);

  // ============================================================
  // 12. 店内の環境光(明るく白く)
  // ============================================================
  const convAmbient = new THREE.PointLight(0xffffff, 18, 16, 1.5);
  convAmbient.position.set(CX, CF + 3.2, 0);
  scene.add(convAmbient);
  const convAmbient2 = new THREE.PointLight(0xf0f8ff, 12, 12, 1.5);
  convAmbient2.position.set(CX, CF + 2.0, 5.0);
  scene.add(convAmbient2);

  // 外から見える明かり漏れ
  const spill = new THREE.PointLight(0xffffff, 12, 10, 1.5);
  spill.position.set(CX, CF + 1.8, Z1 - 1.0);
  scene.add(spill);
};
