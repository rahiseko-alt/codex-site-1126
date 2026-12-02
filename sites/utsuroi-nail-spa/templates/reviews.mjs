const samples = [
  ['ネイル', '手元が自然に明るくなりました', '肌になじむ色を迷っていたら、窓辺の光で見比べさせてくれました。淡いピンクにして、仕事の日も手元を見るのが楽しみです。', 5],
  ['フェイシャル', 'ゆっくり過ごせる午後でした', '頬の乾燥が気になると伝えたら、どこを重点的にケアするか最初に説明してくれました。帰る前に鏡を見たとき、肌がしっとりしていました。', 5],
  ['ボディケア', '力加減の相談がしやすかったです', '首の近くは弱め、肩はもう少し強めと伝えました。途中でも聞いてくれたので、終わるまで肩の力を抜いて過ごせました。', 5],
  ['温浴', '自分のペースで休めました', '温浴と休憩のタイミングを自分で決められるのがよかったです。次回はもう少し時間に余裕のある日に行きたいと思いました。', 4],
  ['ネイル', '爪の形まで丁寧に整えてもらいました', '短めが好きだと伝えて、丸い形に整えてもらいました。飾りのない仕上がりでも指先がすっきり見えて気に入っています。', 5],
  ['フェイシャル', 'はじめてでも流れがわかりました', '肌に触れる前に、洗浄と保湿の順番を教えてくれました。静かな部屋だったので、途中からすっかり緊張がほぐれました。', 5],
];

export function renderReviewSamples(limit = samples.length) {
  const cards = samples.slice(0, limit).map(([category, title, comment, rating]) => `<li class="review-sample">
      <p class="review-sample-category">${category}</p>
      <span class="review-sample-stars" role="img" aria-label="評価 ${rating}／5">${'★'.repeat(rating)}${'☆'.repeat(5 - rating)}</span>
      <h3>${title}</h3>
      <blockquote><p>${comment}</p></blockquote>
    </li>`).join('');

  return `<link rel="stylesheet" href="/reviews.css">
    <p class="review-sample-notice">掲載例（架空のレビュー）</p>
    <ul class="review-sample-grid" aria-label="レビューの掲載例">${cards}</ul>`;
}
