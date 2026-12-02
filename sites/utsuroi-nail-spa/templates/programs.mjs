import { renderReviewSamples } from './reviews.mjs';

const media = {
  studio: ['studio.webp', '午後の光が差し込むうつろいのスタジオ'],
  nail: ['nails.webp', 'ワイン色とヌードカラーのネイル'],
  face: ['facial.webp', 'フェイシャルを受ける横顔'],
  body: ['body.webp', '肩をケアする手元'],
};
function photo(key, attributes = '') {
  const [file, alt] = media[key];
  return `<img src="/assets/${file}" alt="${alt}" loading="lazy" ${attributes}>`;
}
function scene(key) {
  const [x, y, alt] = { tea: [0, 0, '抹茶と焼き菓子'], café: [100, 0, '窓から日が差すカフェ'], event: [0, 100, '色見本を前に集まる人たち'], consult: [100, 100, 'ネイルの色見本を選ぶ手元'] }[key];
  return `<div class="program-scene" role="img" aria-label="${alt}" style="--scene-x:${x}%;--scene-y:${y}%"></div>`;
}
function link(path, title) {
  return `<a class="program-link" href="${path}">${title}</a>`;
}
function section(id, content, classes = '') {
  return `<section id="${id}" data-section="${id}" class="${classes}">${content}</section>`;
}
function page(path, title, content) {
  return { path, title, content: `<main id="main" class="program-page"><link rel="stylesheet" href="/programs.css"><script src="/programs.js" defer></script>${content}</main>` };
}
function accordion(items) {
  return items.map(([label, answer]) => `<details><summary>${label}</summary><p>${answer}</p></details>`).join('');
}
function planRow(id, heading, copy, plans) {
  const articles = plans.map(([label, price, details, image]) => `<article>${photo(image)}<div><h3>${label}</h3><p class="program-price">${price}</p><p>${details}</p>${link('/pages/contact/?topic=membership', '会員について相談する')}</div></article>`).join('');
  return section(id, `<div class="program-plan-intro"><h2>${heading}</h2><p>${copy}</p>${link('/pages/contact/?topic=membership', '入会のご案内')}</div><div class="program-plan-rail" tabindex="0" aria-label="${heading}のプラン">${articles}</div>`, 'program-plan');
}
const club = page('/pages/join-club-chill', 'うつろいクラブ', [
  section('membership-banner', '<p>UTSUROI MEMBERSHIP</p><h1>うつろいクラブ</h1>', 'program-banner'),
  section('membership-intro', '<p>月ごとに、自分をいたわる予定をひとつ。手元や肌、からだを整える会員プランの構成例です。</p>', 'program-centered program-intro'),
  planRow('membership-spa', 'スパの会', '肌とからだのケアを定期的に選べるプラン。', [['スパ会員', '月額の参考 ¥12,000', '毎月、対象のフェイスまたはボディケアから1回分を選びます。', 'face']]),
  section('membership-benefits', [['施術の追加', 'いつものケアに、その日の気分に合わせたオプションを。'], ['会員イベント', 'スタジオで開く小さな催しの案内を先に確認。'], ['商品特典', '店頭で扱うケア用品について、対象商品の特典をご案内。']].map(([h,p]) => `<article><h2>${h}</h2><p>${p}</p></article>`).join(''), 'program-three program-dark'),
  planRow('membership-nail', 'ネイルの会', '仕上がりと来店ペースに合わせて選ぶ、手元のための2つのプラン。', [
    ['つや色', '月額の参考 ¥8,000', 'カラーと基本の手元ケアを楽しむコース。', 'nail'],
    ['重ね色', '月額の参考 ¥11,000', 'ジェルやデザインの選択肢を広げたコース。', 'nail'],
  ]),
  planRow('membership-all', 'うつろい全体の会', 'その月に必要なケアを、フェイス・ボディ・ネイルから選択。', [['全体会員', '月額の参考 ¥18,000', '施術をまたいで使える利用枠と繰り越しの考え方をご案内します。', 'body']]),
  section('membership-faq', `${photo('studio')}<div><h2>ご利用の流れ</h2>${accordion([
    ['会費はいつ支払いますか？', '月ごとの決済を想定したプランです。この確認版には決済機能がありません。'],
    ['その月に通えない場合は？', '未利用分は対象プランの繰り越し条件をご確認ください。'],
    ['友人と一緒に利用できますか？', '利用者を追加する方法は、会員窓口で案内する想定です。'],
    ['会員を休止できますか？', '休止の条件と再開予定日を会員窓口で確認します。'],
    ['退会方法は？', '次回更新までに会員窓口で手続きする想定です。'],
    ['退会すると利用枠はどうなりますか？', '残っている利用枠の扱いは手続き前に条件をご確認ください。'],
    ['どの会員プランがありますか？', 'スパ、ネイル、全体の3つを、このページ上部で確認できます。'],
  ])}${link('/pages/contact/?topic=membership', '会員窓口')}${link('/pages/faq/', 'よくある質問')}</div>`, 'program-split program-questions'),
  section('membership-support', `<h2>プラン選びのご相談</h2><p>頻度や、どのケアから始めるかを相談できる窓口です。</p>${link('/pages/contact/?topic=membership', '相談する')}`, 'program-centered'),
].join(''));

const menu = [
  ['お茶', ['ほうじ茶', '煎茶', '柚子緑茶']],
  ['珈琲', ['深煎り珈琲', 'ミルク珈琲', 'カフェインレス']],
  ['冷たい飲み物', ['梅ソーダ', 'りんごと生姜', '柑橘の炭酸水']],
  ['軽い食事', ['季節野菜のトースト', '胡麻と味噌のスープ', '小さなおにぎり']],
  ['甘味', ['黒糖とくるみ', 'レモンの焼き菓子', '季節の寒天']],
  ['組み合わせ', ['ほうじ茶と焼き菓子', '珈琲とトースト', '煎茶と季節の甘味']],
].map(([name, items]) => `<article aria-label="${name}"><h3>${name}</h3><ul>${items.map(item => `<li>${item}</li>`).join('')}</ul></article>`).join('');
const cafe = page('/pages/services-cafe', 'うつろいカフェ', [
  section('cafe-intro', `<div><h1>うつろいカフェ</h1><p>施術の前後に、温かいお茶や軽い食事を。予定のあいだに、気持ちを落ち着ける一席です。</p></div>${scene('tea')}`, 'program-split cafe-intro'),
  section('cafe-hours', `${scene('café')}<div><p class="eyebrow">東京・代々木上原</p><h2>営業のご案内</h2><dl><div><dt>月–木</dt><dd>9:30–15:30</dd></div><div><dt>金・土</dt><dd>9:30–19:30</dd></div><div><dt>日</dt><dd>9:30–15:30</dd></div></dl><small>表示はコンセプトサイトの営業枠例です。</small></div>`, 'program-split cafe-hours'),
  section('cafe-menu-intro', '<h2>カフェメニュー</h2><p>深煎りのお茶、香りのよい飲み物、軽いおやつを季節に合わせて。</p><p>うつろいカフェのメニュー構成例</p>', 'program-centered'),
  section('cafe-menu', menu, 'program-menu'),
].join(''));

const nailLooks = [
  ['素肌のつや', 1], ['赤い絹', 1], ['ミルクの縁', 2], ['灰色の編み目', 1],
  ['花びらの膜', 1], ['琥珀の雫', 3], ['深緑のしずく', 1], ['淡い砂糖', 2],
  ['石に引いた線', 2], ['すみれの光', 2], ['薄紅と細金', 3], ['白桃の石肌', 3],
  ['夜と真珠', 3], ['葉の光沢', 2], ['夕日の金箔', 3], ['秋の果実', 1],
];
function nailArt(name, index) {
  const x = (index % 4) * 100 / 3;
  const y = Math.floor(index / 4) * 100 / 3;
  return `<div class="lookbook-image" role="img" aria-label="${name}のネイルデザイン" style="--nail-x:${x}%;--nail-y:${y}%"></div>`;
}
const lookbook = page('/pages/lookbook', 'ネイルのルックブック', [
  section('lookbook-intro', `<div><p><a href="/">トップ</a> / ルックブック</p><h1><span>ネイルの</span><wbr><span>ルックブック</span></h1><p>線、色、光を手元に。気になるデザインを見つけたら、仕上がりの色も選べます。</p>${link('/pages/service-nail/', 'ネイルアートの施術と料金')}</div>${photo('nail')}`, 'program-split lookbook-intro'),
  section('lookbook-gallery', `<nav class="lookbook-filters" aria-label="デザインの絞り込み"><button type="button" data-lookbook-all aria-pressed="true">すべて</button><a href="/pages/spa-services/?category=nail&amp;style=simple" data-lookbook-level="1">シンプル</a><a href="/pages/spa-services/?category=nail&amp;style=accent" data-lookbook-level="2">アクセント</a><a href="/pages/spa-services/?category=nail&amp;style=art" data-lookbook-level="3">アート</a></nav><div class="lookbook-grid">${nailLooks.map(([name, level], index) => `<article data-lookbook-item="${level}">${nailArt(name, index)}<div><p aria-label="料金レベル ${level}">${'¥'.repeat(level)}</p><h2>${name}</h2><a class="program-link" href="#booking" data-book="nail" data-treatment-label="${name}">このデザインで予約を確認</a></div></article>`).join('')}</div>`, ''),
].join(''));

function hero(id, heading, copy, action, image) {
  return section(id, `${image === 'event' ? scene('event') : photo(image)}<div><h1>${heading}</h1><p>${copy}</p>${action}</div>`, 'program-hero');
}
const events = page('/pages/soho-chill-events', 'うつろいのイベント', [
  hero('events-hero', '<span>うつろいの</span><wbr><span>イベント</span>', '集まる人と、その日の場所に合わせて。手元やからだを休める時間を企画します。', link('/pages/contact/?topic=event', 'イベントの問い合わせ'), 'event'),
  section('events-cards', [
    ['職場でひと息', '仕事の区切りに、手元や肩をいたわる短いケア。', 'body'],
    ['会場へ出張', '撮影、発表会、集まりに合わせて会場の一角を整えます。', 'nail'],
    ['スタジオで集まる', '少人数で席を囲み、色選びやケアを楽しむ会。', 'face'],
  ].map(([title, copy, image]) => `<article>${photo(image)}<h2>${title}</h2><p>${copy}</p>${link('/pages/contact/?topic=event', '問い合わせ')}</article>`).join(''), 'program-three events-cards'),
].join(''));
const reviews = page('/pages/reviews', 'ご利用者の声', [
  hero('reviews-hero', 'ご利用者の声', '施術ごとの感想の掲載例をご覧いただけます。', link('/#book-now', '施術予約へ'), 'face'),
  section('reviews-intro', '<h2>施術ごとの感想</h2>', 'program-centered'),
  section('reviews-feed', renderReviewSamples(), 'program-centered'),
].join(''));

export const programPages = [club, cafe, lookbook, events, reviews];
