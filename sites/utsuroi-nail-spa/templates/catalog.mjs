const categories = {
  face: {
    label: 'フェイシャル', title: '代々木上原のフェイシャル', asset: 'facial', alt: '肌をいたわるフェイシャルの手元', directory: 'service-face',
    intro: '肌の状態、その日の心地よさに合わせて。保湿から輪郭まわりのお手入れまで、静かなケアの時間を。',
    services: [
      ['肌をほどくクレンジング',50,'毛穴や皮脂が気になる部分をやさしく洗浄し、保湿で整える。'],
      ['ゆらぐ肌のいたわり',50,'乾燥しがちな肌を、穏やかな保湿とやわらかな手技で包む。'],
      ['うるおいとつや',50,'保湿を中心に、うるおいのある仕上がりを目指すケア。'],
      ['角質ケア',45,'肌の様子に合わせた角質ケアと、その後の保湿。'],
      ['短いフェイシャル',30,'短い時間でクレンジングと保湿をひと通り。'],
      ['フェイスラインケア',60,'顔と首まわりを中心とした、やさしいハンドケア。'],
      ['毛並みと肌の追加ケア',20,'肌の状態を確認し、表面の手入れを追加する。'],
      ['背中のスキンケア',50,'手が届きにくい背中を洗浄し、保湿で整える。'],
      ['保湿を重ねるケア',60,'保湿を段階的に重ね、肌に触れる時間をゆっくり取る。'],
    ],
    extras: [
      ['フェイス用のストーンケア','顔と首まわりに滑らかなストーンを添える追加ケア。'],
      ['ひんやりグローブ','冷たいグローブを使って、頬から額へゆっくりと。'],
      ['ライトケア・年齢に応じたお手入れ','光を用いる追加ケアの案内。実施条件は確認版では未確定。'],
      ['ライトケア・肌のゆらぎ','肌の様子について相談する追加ケアの案内。実施条件は確認版では未確定。'],
      ['目元と唇の保湿','目元と唇に保湿の工程を追加。'],
    ],
  },
  nail: {
    label: 'ネイル', title: '代々木上原のネイルケア', asset: 'nails', alt: 'ワイン色とベージュのネイル', directory: 'service-nail',
    intro: '手元と足元のお手入れ。薄く透ける色から、季節をまとう小さなデザインまで。',
    services: [
      ['足先のケア',50,'爪の形を整え、足元をすっきりと仕上げる。'],
      ['ジェルカラー',60,'爪の形を整え、好きな色のジェルで仕上げる。'],
      ['ジェルチップ',75,'チップで長さを整え、全体の形をそろえる。'],
      ['ネイルケア＆カラー',60,'爪と甘皮を整え、ポリッシュで色を添える。'],
      ['チップの装着',45,'用意したチップを爪の形に合わせて装着する。'],
      ['ジェルのネイルアート',75,'ジェルカラーに、選んだ模様を加える。'],
      ['抹茶色のシアーネイル',60,'肌になじみやすい、透け感のある緑を重ねる。'],
      ['チップとネイルアート',90,'チップによる長さ出しとアートを組み合わせる。'],
      ['ポリッシュのネイルアート',65,'ポリッシュカラーに繊細な模様を描く。'],
      ['カラーの塗り替え',30,'今の色を外し、選んだ色へ塗り替える。'],
      ['かかとと爪のお手入れ',65,'足裏とかかとのお手入れを含むフットケア。'],
      ['透け色のネイル',55,'素の爪の色を活かした薄付きのカラー。'],
      ['足元のスペシャルケア',70,'足先からかかとまで整え、保湿で仕上げる。'],
    ],
  },
  body: {
    label: 'ボディ', title: '代々木上原のボディケア', asset: 'body', alt: '肩のオイルケアをする施術者の手', directory: 'service-body',
    intro: '肩や背中が重い日、足をゆっくり休めたい日。力加減をご相談しながら全身をいたわります。',
    services: [
      ['全身のオイルケア',75,'首から足先まで、その日の状態に合わせた全身ケア。'],
      ['静かに休むボディケア',60,'ゆったりした手技と呼吸のテンポでリラックス。'],
      ['ふたりのボディケア',60,'ふたりで一緒に過ごすボディケアの時間。'],
      ['足裏のケア',30,'足裏とふくらはぎをやさしい圧でほぐす。'],
      ['流れる手技のボディケア',65,'背中や脚を流れるような手技で整える。'],
      ['しっかり圧のボディケア',65,'強さを相談しながら、こわばる部分を中心にケア。'],
      ['首・肩の集中ケア',30,'首、肩、肩甲骨まわりを中心にほぐす。'],
      ['ストレッチケア',50,'無理のない範囲で身体を伸ばし、呼吸を整える。'],
      ['妊娠期のやさしいケア',60,'体勢や力加減を相談して進める施術の案内。'],
    ],
    extras: [
      ['カッピング','カップを用いたボディケア。希望や肌の状態を相談して追加。'],
      ['香りのオイル','香りの好みに合わせてボディ用のオイルを選ぶ。'],
      ['ホットストーン','温めたストーンを身体の一部に当てるケア。'],
      ['植物性バーム','肩など気になる部分に植物性のバームでケアを追加。'],
      ['ボディ用のツール','施術者と相談し、手技にボディ用のツールを組み合わせる。'],
    ],
  },
  heat: {
    label: '温浴', title: '代々木上原のプライベート温浴', asset: 'heat', alt: '木のベンチと温かい照明の個室サウナ', directory: 'service-heat',
    intro: '木の香りと穏やかな温かさの中で、自分のペースで過ごす個室の温浴。',
    services: [
      ['プライベート温浴 60分',60,'温浴と休憩を自分のペースで組み合わせる60分。'],
      ['プライベート温浴 75分',75,'休憩の間隔にもゆとりを持たせた75分。'],
    ],
  },
};

function renderService(category, service, index, defaultCategory) {
  const [title, minutes, description] = service;
  const visible = category === defaultCategory && index === 0;
  const data = categories[category];
  return {
    selector: `<li data-group="${category}"${category === defaultCategory ? '' : ' hidden'}><button type="button" data-item="${category}-${index}" aria-controls="detail-${category}-${index}" aria-pressed="${visible}">${title}</button></li>`,
    detail: `<article class="catalog-detail" id="detail-${category}-${index}" data-detail="${category}-${index}"${visible ? '' : ' hidden'}>
      <img src="/assets/${data.asset}.webp" alt="${data.alt}" loading="lazy">
      <div><h3>${title}</h3><p>${description}</p><p class="catalog-duration">${minutes}分 <small>／ 税込参考料金 ${(minutes * 150).toLocaleString('ja-JP')}円</small></p>
      <a class="button button-dark" href="#booking" data-book="${category}" data-treatment-label="${title}">この施術を予約</a></div></article>`,
  };
}

function catalogContent(currentCategory) {
  const selected = currentCategory || 'face';
  const current = categories[selected];
  const title = currentCategory ? current.title : 'うつろいの施術一覧';
  const options = Object.entries(categories).flatMap(([key, category]) =>
    category.services.map((service, index) => renderService(key, service, index, selected)));
  const links = Object.entries(categories).filter(([key]) => !currentCategory || key === currentCategory);
  return `<main id="main" class="catalog" data-catalog data-initial-category="${selected}" data-dedicated="${Boolean(currentCategory)}" data-section="catalog">
    <link rel="stylesheet" href="/catalog.css">
    <script src="/catalog.js" defer></script>
    <section class="catalog-intro" data-section="catalog-intro">
      <div class="catalog-window"><div class="catalog-track">
        ${Object.entries(categories).map(([key, {asset, alt}]) => `<div class="catalog-slide" data-media="${key}" aria-hidden="${key !== selected}"><img src="/assets/${asset}.webp" alt="${alt}"></div>`).join('')}
      </div></div>
      <div class="catalog-copy">
        <nav class="catalog-breadcrumb" aria-label="現在の位置"><a href="/">ホーム</a> <span aria-hidden="true">／</span> <span>${title}</span></nav>
        <p class="eyebrow">Treatments</p><h1>${title}</h1>
        <p>${currentCategory ? current.intro : 'ネイル、フェイシャル、ボディと温浴。今日の自分に合うケアを選ぶ。'}</p>
        <nav class="catalog-filters" aria-label="施術カテゴリ">${links.map(([key, {label}]) => `<a class="button button-outline" data-catalog-filter="${key}"${key === selected ? ' aria-current="true"' : ''} href="/pages/spa-services/?category=${key}">${label}</a>`).join('')}</nav>
      </div>
    </section>
    <section class="catalog-options" data-section="catalog-options" aria-labelledby="catalog-menu-title">
      <div><h2 id="catalog-menu-title">施術メニュー</h2><ul aria-label="施術を選ぶ">${options.map(option => option.selector).join('')}</ul></div>
      <div>${options.map(option => option.detail).join('')}<p class="sr-only" id="catalog-status" aria-live="polite"></p></div>
    </section>
    <section class="catalog-extras" data-section="catalog-extras"${current.extras ? '' : ' hidden'} aria-labelledby="catalog-extras-title">
      <img src="/assets/${current.asset}.webp" alt="" loading="lazy" data-extras-image>
      <div><h2 id="catalog-extras-title">追加ケア</h2>
        ${Object.entries(categories).filter(([, value]) => value.extras).map(([key, value]) => `<div data-extras="${key}"${key === selected ? '' : ' hidden'}>${value.extras.map(([name, description]) => `<details><summary>${name}</summary><p>${description}</p></details>`).join('')}</div>`).join('')}
      </div>
    </section>
  </main>`;
}

export const catalogPages = [
  { path: '/pages/spa-services', title: '施術一覧', content: catalogContent() },
  ...Object.entries(categories).map(([key, { directory, title }]) => ({ path: `/pages/${directory}`, title, content: catalogContent(key) })),
];
