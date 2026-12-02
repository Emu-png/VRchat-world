# 夜の街角カフェ 〜屋上から見る街〜 — 3Dプレビュー

VRChatワールドの構成を **ブラウザで確認できる3Dプレビュー**です。
three.js で作られているので、PC・スマホのブラウザでそのまま動きます。
対応デバイスでは **WebXR でVR表示**も可能です。

## 見られるもの

| 場所 | 内容 |
| --- | --- |
| カフェ(1F) | カウンター、テーブル席、ソファ、共有ボード、店内照明 |
| カジノ(3F) | ルーレットテーブル、スロット、バー、ネオン照明 |
| コンビニ(1F) | 棚、冷蔵ケース、レジ、自動ドア |
| 屋上(ビルB) | 手すり、ベンチ、植栽、夜景ビュー |
| 街路 | 街灯、自販機、破線 |
| 遠景 | 高層ビル群、窓明かり、ネオン看板、航空障害灯の点滅 |

## 操作

### 歩いて見る
- **PC**: `W A S D` で移動、マウスで視点
- **スマホ**: 画面左下の仮想スティックで移動、画面ドラッグで視点

### 全体を見る
- ドラッグで回転、ピンチ/ホイールでズーム

### VRで見る
- WebXR対応ブラウザ + ヘッドセット(Quest等)で「VRで見る」ボタンが出ます

## GitHub Pages で公開する

### 1. リポジトリを作成
GitHubで新規リポジトリ `night-cafe-world` を作成(Public)。

### 2. ローカルから push
```bash
cd night-cafe-world
git init
git add .
git commit -m "Add 3D world preview"
git branch -M main
git remote add origin https://github.com/<あなたのユーザー名>/night-cafe-world.git
git push -u origin main
```

### 3. Pages を有効化
GitHub のリポジトリ → **Settings** → **Pages**
- Source: **Deploy from a branch**
- Branch: **main** / **(root)**
- Save

数分後、`https://<あなたのユーザー名>.github.io/night-cafe-world/` で公開されます。

### スマホで見る
スマホのブラウザで上記URLを開くだけです。
ホーム画面に追加するとアプリっぽく開けます。

## ローカルで動かす(Macがあれば)
```bash
cd night-cafe-world
npx serve .
```
`http://localhost:3000` を開く。

## デバッグ用カメラ指定(URLパラメータ)

レンダリング確認用に、URLパラメータでカメラ位置を指定できます。

| パラメータ | 例 | 内容 |
| --- | --- | --- |
| `mode` | `walk` / `orbit` | 起動モード |
| `pos` | `-13,1.65,0` | カメラ位置 `x,y,z` |
| `look` | `-13,1.5,-4` | 注視点 `x,y,z` |
| `fov` | `75` | 垂直画角(10〜120) |
| `hud` | `0` | HUD・スティックを隠す |

例:
```
index.html?mode=walk&pos=-13,1.65,3.5&look=-13,1.5,-4
index.html?mode=orbit&pos=52,40,60&look=0,14,0&hud=0
```

`mode=walk` でもポインタロックは行わないため、ヘッドレス撮影でもそのまま使えます。

## ヘッドレスで描画確認(スクリーンショット)

Python 3 と Chrome があれば、実描画を撮影して確認できます。

```bash
tools/serve.sh                 # ローカルサーバー(127.0.0.1:4173)
tools/shot.sh shots/x.png "?mode=walk&pos=-13,1.65,0&look=-13,1.6,-5"
tools/shots.sh                 # 主要スポットをまとめて撮影
```

## ファイル構成
```
night-cafe-world/
  index.html                 # 起動画面・HUD
  style.css                  # スタイル
  main.js                    # three.js シーン(ワールドの箱組み)
  cafe-interior.js           # カフェ内装
  convenience-interior.js    # コンビニ内装
  tools/serve.sh             # ローカルサーバー起動
  tools/shot.sh              # 1枚撮影
  tools/shots.sh             # 主要スポット一括撮影
  package.json
```

## 注意
- これは **構成確認用の簡易プレビュー**です。本物のVRChatワールドではありません
- 座標・寸法は `vrchat-world-plan.md` の設計に合わせています
- テクスチャや家具は箱で近似しています
