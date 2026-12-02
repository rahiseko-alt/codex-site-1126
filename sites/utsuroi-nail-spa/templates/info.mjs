const paths = [
  ['/pages/about-us', 'うつろいについて'],
  ['/pages/contact', 'お問い合わせ'],
  ['/pages/privacy-policy', '店舗のプライバシー'],
  ['/policies/privacy-policy', 'オンライン利用の方針'],
  ['/pages/careers', '採用のご案内'],
  ['/pages/faq', 'よくある質問'],
];
function details(items) {
  return items.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('');
}
function page(path, title, id, body, sidebar = true) {
  const links = paths.map(([url, label]) => `<a href="${url}/"${path === url ? ' aria-current="page"' : ''}>${label}</a>`).join('');
  const nav = sidebar ? `<aside><nav aria-label="店舗とブランドについて">${links}</nav></aside>` : '';
  return { path, title, content: `<main id="main" class="info-page"><link rel="stylesheet" href="/info.css"><script src="/info.js" defer></script><section data-section="${id}" class="${sidebar ? 'info-layout' : 'info-policy'}">${nav}<article><h1>${title}</h1>${body}</article></section></main>` };
}
const categories = { face: 'フェイシャル', body: 'ボディ', nail: 'ネイル', heat: '温浴' };
const notConnected = 'この確認版では決済や予約内容の送信を行いません。';
const contactLink = '<a href="/pages/contact/">お問い合わせ</a>';
const clubLink = '<a href="/pages/join-club-chill/">うつろいクラブ</a>';
const bookingQuestions = [
  ['予約時にカードの登録は必要ですか？', notConnected],
  ['どこから予約できますか？', '<a href="/#book-now">施術別の予約入口</a>から、希望日時の入力を試せます。'],
  ['日時の変更やキャンセルは？', '変更・取消を受け付ける窓口は未接続です。'],
  ['キャンセル条件は？', '実際の予約を受け付ける際の条件は、予約前に表示する想定です。'],
  ['遅れそうな場合は？', '実店舗の窓口が開設された後は、到着予定をお知らせください。'],
  ['どれくらい前から予約できますか？', 'カレンダーで希望日の入力を確認できます。掲載枠は実際の空き状況を示しません。'],
  ['グループで利用できますか？', '<a href="/pages/soho-chill-events/">イベント案内</a>から人数と用途を伝える流れを確認できます。'],
  ['スマートフォン決済を使えますか？', notConnected],
  ['ペット同伴で入れますか？', '施設の利用条件は店舗情報が確定した後に案内します。'],
];
const clubQuestions = [
  ['会費の支払い時期は？', '月額プランの構成例です。決済は行いません。'],
  ['未利用分は繰り越せますか？', `${clubLink}に各プランの利用枠を案内しています。`],
  ['会員でない人を誘えますか？', '同伴の条件はプランの案内をご確認ください。'],
  ['期間を決めて休会できますか？', '現在、正式な入会・休会の受付はありません。'],
  ['退会するには？', '退会手続きは会員窓口で案内する想定です。'],
  ['退会後の利用枠はどうなりますか？', '残りの利用枠の扱いは、手続き時にご確認ください。'],
  ['どのようなプランがありますか？', `${clubLink}にスパ、ネイル、全体の各プランを掲載しています。`],
];
const giftQuestions = [
  ['ケアを贈り物にできますか？', 'ギフトについての案内です。この確認版で購入や決済はできません。'],
  ['ギフトカードで予約できますか？', 'カード番号を入力する欄はありません。'],
  ['受け取ったカードはどう使いますか？', '正式な発行サービスが決まった後に、利用方法を案内します。'],
  ['ギフトカードと会員特典を一緒に使えますか？', '利用条件や併用の可否は、正式な発行・会員条件をご確認ください。'],
  ['有効期限はありますか？', '正式なカードはまだ発行していません。'],
];
const advice = '不明点は施術前に担当者へご相談ください。';
const medical = '医療行為に当たる相談は、施術前に医療機関へご確認ください。';
const draft = '設備や当日の運用は正式なご案内でご確認ください。';
const gratuity = 'この確認版には、チップや追加の決済を行う仕組みはありません。';
const phaseQuestions = [
  ['来店前', {
    face: [
      ['初めてのフェイシャルで準備することは？', '刺激を感じやすい箇所や、普段の肌のお手入れを伺います。'],
      ['次に受ける時期はどう選びますか？', advice],
      ['年齢に条件はありますか？', draft],
      ['妊娠中でも受けられますか？', medical],
      ['カウンセリングシートはいつ書きますか？', '実施時には担当の案内に沿って施術前に記入します。このサイトには記入欄がありません。'],
      ['美容医療の後はいつ受けられますか？', medical],
      ['唇に炎症がある場合も受けられますか？', medical],
    ],
    body: [
      ['初めてのボディケアの流れは？', '最初のカウンセリングで触れてほしくない箇所や圧の強さを相談します。'],
      ['直前に食事をしてもいいですか？', advice],
      ['どのくらいの間隔で通いますか？', advice],
      ['年齢に条件はありますか？', draft],
      ['妊娠中でも受けられますか？', medical],
      ['事前のカウンセリングはありますか？', '体調とご希望を確認する流れを想定しています。'],
      ['担当を指定することはできますか？', '指名受付は未接続です。'],
      ['カッピングとは？', '皮膚に吸着する器具を使用する追加メニューを想定しています。'],
      ['カッピングはどのように行いますか？', '具体的な施術の手順と利用可否は、専門の施術者にご確認ください。'],
      ['カッピングで何をケアしますか？', '医療上の効果を案内するものではありません。施術範囲は担当者にご確認ください。'],
      ['妊娠中にカッピングを受けてもいいですか？', medical],
    ],
    nail: [
      ['初めてネイルを予約するときは？', '手もと、足もと、デザインの希望に合わせてメニューを選びます。'],
      ['年齢に条件はありますか？', draft],
      ['長さ出しのメニューはありますか？', '選べるケアの例は<a href="/pages/service-nail/">ネイルの施術一覧</a>で確認できます。'],
      ['ジェルを付けたままでも予約できますか？', 'オフが必要な場合は、施術前にその種類を担当者へお伝えください。'],
      ['担当のネイリストは指名できますか？', '指名受付は未接続です。'],
      ['手と足のメニューは先に決めますか？', '施術時間の目安が異なるので、予約時に希望に近いものを選びます。'],
      ['デザインは当日に決められますか？', '<a href="/pages/lookbook/">ルックブック</a>を参考に、好みの色や模様をお伝えください。'],
    ],
    heat: [
      ['初めて温浴を使う場合は？', '利用前に体調や休憩の取り方を担当者と確認します。'],
      ['妊娠中でも利用できますか？', medical],
      ['その後にネイル・フェイシャルを選べますか？', '複数の施術を選ぶ場合は、所要時間と順序を利用前に確認する想定です。'],
      ['お手洗いはどこにありますか？', draft],
    ],
  }],
  ['ご利用中', {
    face: [['どこまでケアしますか？', '選んだメニューの範囲を担当者と最初に確認します。'], ['担当者に伝えるとよいことは？', '気になる刺激や、会話の希望をお伝えください。'], ['静かに過ごせますか？', '会話を控えてほしいときは、最初に希望を伝えられます。']],
    body: [['担当者に伝えることは？', '避けたい箇所と圧の好みを伝えます。'], ['会話なしで過ごせますか？', '静かに過ごす希望を担当者へお伝えください。']],
    nail: [['店内で色を選べますか？', '仕上がりは見本から選ぶ想定です。'], ['形やデザインが違うと感じたら？', 'なるべく施術中に、気になった箇所を担当者へお伝えください。'], ['甘皮のケアはありますか？', '仕上げとお手入れの範囲は各メニューをご確認ください。']],
    heat: [['シャワーはありますか？', draft], ['何を着て利用しますか？', draft], ['予定時間を超えそうな場合は？', '予約枠の延長については受付で確認する想定です。']],
  }],
  ['ご利用後', {
    face: [['お礼として追加料金を払えますか？', gratuity], ['カードでお礼を追加できますか？', gratuity], ['すぐに通常の予定に戻れますか？', advice], ['メイクはいつからできますか？', advice]],
    body: [['チップを渡す必要はありますか？', gratuity], ['チップをカードで払えますか？', gratuity], ['気になる痛みや跡がある場合は？', medical], ['運動などはすぐに再開できますか？', advice], ['カッピングの跡が気になるときは？', medical]],
    nail: [['ネイル施術でもチップは必要ですか？', gratuity], ['チップをカードで支払えますか？', gratuity]],
    heat: [['利用後はどう過ごしますか？', '休憩や体調の確認は施設の案内をご確認ください。'], ['利用後に別の施術を選べますか？', '<a href="/pages/spa-services/">施術一覧</a>で所要時間と内容を確認できます。']],
  }],
];

const faq = page('/pages/faq', 'よくある質問', 'faq-layout', [
  `<h2>ご予約</h2>${details(bookingQuestions)}<h2>うつろいクラブ</h2>${details(clubQuestions)}<h2>ギフトカード</h2>${details(giftQuestions)}`,
  `<h2>施術について</h2><div class="info-filters" role="group" aria-label="施術の種類">${Object.entries(categories).map(([key, label]) => `<button type="button" data-faq-filter="${key}" aria-pressed="${key === 'face'}">${label}</button>`).join('')}</div>`,
  ...phaseQuestions.map(([phase, data]) => `<h3>${phase}</h3>${Object.entries(data).map(([key, items]) => `<div data-faq-category="${key}"${key === 'face' ? '' : ' hidden'}>${details(items)}</div>`).join('')}`),
].join(''));

const contact = page('/pages/contact', 'お問い合わせ', 'contact-layout', `
  <p>ご予約、施術、会員プランなどについての窓口です。</p>
  <dl class="info-contacts">
    <div><dt>所在地の設定</dt><dd>東京・代々木上原</dd></div>
    <div><dt>営業時間</dt><dd><a href="/pages/services-cafe/#cafe-hours">店舗時間の見本を確認</a></dd></div>
    <div id="shop"><dt>ご予約・ご注文</dt><dd><a href="/#book-now">予約の入力画面</a></dd></div>
    <div><dt>会員について</dt><dd>${clubLink}</dd></div>
    <div><dt>イベントについて</dt><dd><a href="/pages/soho-chill-events/">イベントのご案内</a></dd></div>
    <div><dt>採用について</dt><dd><a href="/pages/careers/">募集構成の見本</a></dd></div>
  </dl>
  <form class="info-contact-form" aria-label="お問い合わせの確認" data-contact-form>
    <label for="contact-name">お名前</label><input id="contact-name" name="name" autocomplete="name">
    <label for="contact-email">メールアドレス</label><input id="contact-email" name="email" autocomplete="email" type="email" required>
    <label for="contact-phone">電話番号</label><input id="contact-phone" name="phone" autocomplete="tel" type="tel">
    <label for="contact-message">お問い合わせ内容</label><textarea id="contact-message" name="message" rows="6"></textarea>
    <button type="submit" disabled>入力を確認する</button>
    <output role="status">確認用のフォームです。送信・保存は行いません。</output>
  </form>`);

const shopPrivacy = page('/pages/privacy-policy', '店舗のプライバシー', 'shop-privacy-layout', `
  <p>うつろいの店舗情報と問い合わせ画面を確認するためのコンセプトサイト向けの案内です。営業中の店舗に対する規約を示すものではありません。</p>
  <p>この版ではフォームに入力した情報を画面内だけで扱います。問い合わせや予約を外部に送信する機能はありません。</p>
  <p>外部サービスへ進む際には、そのサービスの表示を確認してください。サイト全体の説明は<a href="/policies/privacy-policy/">オンライン利用の方針</a>にあります。</p>
  <h2>モバイルサービスの利用案内</h2><h3>うつろい Nail &amp; Spa</h3>
  <p>この版ではSMSによる予約通知、販促メッセージ、購読手続きを行いません。配信機能が正式に提供される場合には、開始・停止・問い合わせ方法と提供元の方針を、登録前に確認できるよう案内します。</p>`);

const about = page('/pages/about-us', 'うつろいについて', 'about-layout', `
  <h2>街の時間に、小さな余白を</h2><p>うつろいは、代々木上原を舞台にしたネイル・スパ・カフェのコンセプトです。手元を整える日も、ひと息つく日も、ひとつの場所で過ごす体験を考えました。</p>
  <h2>はじまり</h2><p>施術の前に好みを話す時間や、帰る前にお茶を飲む時間にも意味がある。そんな日常の余白をひとつの空間にまとめたのが、うつろいの構想です。</p>
  <h2>大切にしていること</h2><p><strong>その日の自分に合わせる。</strong> 色や過ごし方を、急がずに選べるようにする。</p><p><strong>手入れを身近に。</strong> 予定と予算を考えながら、その日にちょうどよいケアを見つけられるようにする。</p>
  <h2>空間</h2><p>木目、生成り、布の赤み。光と時間によって自然に表情が変わる、明るさを抑えた空間を想定しています。</p>
  <h2>施術とカフェ</h2><p><a href="/pages/spa-services/">ネイル、フェイシャル、ボディ、温浴</a>の内容を読み比べられます。<a href="/pages/services-cafe/">カフェ</a>では、施術前後の一杯をご案内しています。</p>`);

const careers = page('/pages/careers', '採用のご案内', 'careers-layout', `
  <h2>うつろいの仕事</h2><p>スタジオを運営する際に関わる仕事の構成例です。現時点で応募の受付はありません。</p>
  <h3>フェイシャル担当</h3><p>ケア前のヒアリング、衛生管理、施術後のご案内を担当します。実際の募集では経験と必要な資格を明示する想定です。</p><p>${contactLink}</p>
  <h3>イベント・広報アシスタント</h3><p>催しの準備と進行、写真やお知らせの整理を手伝います。少人数の現場で複数の役割に関わります。</p><p>${contactLink}</p>
  <h3>コンテンツ制作者</h3><p>空間や手元の写真・映像を通じて、スタジオでの過ごし方を伝える仕事です。</p><p>${contactLink}</p>`);

const onlineSections = [
  ['取得または処理する情報', '予約日、施術、名前などの入力欄は動作確認のためのものです。個人を特定できる情報を試験入力する必要はありません。'],
  ['情報の取得元', '確認用フォームに入力した内容は、表示中のページ内で扱います。'],
  ['利用目的', '入力が正しく行えるか、希望日やメニューが確認画面に引き継がれるかを試すためです。'],
  ['情報の開示', '問い合わせや予約の確認機能から、第三者への送信は行いません。'],
  ['外部プラットフォームとの関係', 'このコンセプト版に商品購入、会費決済、予約の外部連携は接続されていません。'],
  ['外部のウェブサイト', '外部のページへ遷移する場合には、そのページの利用条件をご確認ください。'],
  ['未成年の情報', 'この版の入力欄を通じた登録や契約はありません。'],
  ['情報の管理と保持', '確認画面に出る入力内容を、うつろいのデータベースには保存しません。'],
  ['利用者の選択', '入力欄を操作しなくても、公開されている施術や店舗案内を閲覧できます。'],
  ['ご意見とご相談', `${contactLink}は画面の確認用で、入力内容は窓口に届きません。`],
  ['国外への転送', 'この版の確認フォームから情報を海外の予約・問い合わせ事業者に送信する機能はありません。ホスティング事業者の運用はこの説明の対象外です。'],
  ['この説明の変更', '外部連携や情報の扱いが変わるときは、運用開始前の説明を更新する想定です。'],
  ['関連する窓口', '<a href="/pages/privacy-policy/">店舗のプライバシー</a>に店頭や通知についての説明をまとめています。'],
];
const onlinePrivacy = page('/policies/privacy-policy', 'オンライン利用の方針', 'online-privacy', `
  <p class="info-policy-date">改訂日 <time datetime="2026-12-02">2026年12月2日</time></p>
  <p>この説明はコンセプト版のサイト内で確認できる情報の扱いに関するものです。</p>
  ${onlineSections.map(([title, copy]) => `<h2>${title}</h2><p>${copy}</p>`).join('')}`, false);

export const infoPages = [faq, contact, shopPrivacy, about, careers, onlinePrivacy];
