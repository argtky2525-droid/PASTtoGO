# 過去問マスター

ログインなしで使える、学内試験の過去問アプリです。学内試験「障害者の歯科治療（4年 本試験・40問）」が入っています。
記録は開いた端末のブラウザにだけ保存され、ほかの端末とは同期しません。一度開けばオフラインでも使えます。

## GitHub Pages で公開する

1. GitHub で新しいリポジトリを作る（Public）
2. このフォルダの中身をすべてアップロードする（`index.html` がリポジトリのいちばん上に来るように）
3. Settings → Pages → Source を「Deploy from a branch」、Branch を `main` と `/ (root)` にして Save
4. 数分後に表示される `https://ユーザー名.github.io/リポジトリ名/` を開く

## 科目を足す

1. `data/school-○○.json` と画像を `assets/school/○○/` に置く
2. `index.html` の `Object.assign(BOOKS,{ … })` に1行足す
   `school2:{title:'インプラント歯科学',subtitle:'4年 本試験',questionCount:34,files:["data/school-implant.json"],school:true}`
3. `sw.js` に `UPDATED_DATA_FILES.push('./data/school-implant.json');` を足す

## 注意

講義スライドと試験問題が入っています。公開リポジトリと URL は誰でも見られます。
