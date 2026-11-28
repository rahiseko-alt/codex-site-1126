"""Build the Japanese edition using the existing Townhouse theme."""
from html import escape, unescape
from html.parser import HTMLParser
from pathlib import Path
import re
import shutil
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent.parent
ORIGIN = 'https://sui-nail-atelier.kkoheikosehira.chatgpt.site'
BASE = '#shopify-section-template--31374669054326__'
LINK = {
    'services': BASE + 'services_showcase_wWGcnW',
    'collection': BASE + 'featured_collection_ckPaNz',
    'ingredients': BASE + 'ingredient_spotlight_aTQtjB',
    'tips': BASE + 'section_loved_by_clients_mmaQFL',
    'about': BASE + 'about_visionary_AHy8zL',
}
TEXT = {
    'Townhouse UK':'sui nail atelier', 'United Kingdom':'東京', 'United States':'神奈川', 'UK':'東京',
    'Get 25% off your first booking with code 25NEW':'東京・神奈川の予約制ネイルアトリエ',
    'Account':'サロン案内', 'Rewards':'メンバー案内', 'Join Rewards':'お知らせを受け取る',
    'Search':'検索', 'Bag':'バッグ', 'Bag (0)':'バッグ（0）', 'Cart':'バッグ',
    'About':'アトリエについて', 'About Us':'アトリエについて', 'Services':'メニュー',
    'Shop':'ショップ', 'SHOP':'ショップ', 'INSPIRATION':'デザイン', 'Find a Salon':'店舗を探す',
    'Events':'イベント', 'EVENTS':'イベント', 'BOOK NOW':'予約を見る', 'Book Now':'予約を見る',
    'Flawless Nail Polish':'ネイルカラー', 'Flawless Polish':'ネイルカラー',
    'Gift Sets':'ギフトセット', 'Gift Cards':'ギフトカード', 'Nail and Hand Care':'ネイル・ハンドケア',
    'Lookbook':'ルックブック', 'Explore':'見る', 'Explore →':'見る →', 'Nail Art Lookbook':'ネイルデザイン',
    'Colour Library':'カラーパレット', 'Private Events':'貸切イベント', 'External Events':'出張イベント',
    'Group Packages':'グループ予約', 'Close':'閉じる', 'Close Search':'検索を閉じる',
    'Trending:':'注目', 'Locations':'店舗', 'Recommended For You':'おすすめ', 'Recently Viewed':'最近見た商品',
    'Coffee Break Kit':'朝霧のケアセット', 'Everyday Essentials Kit':'デイリーケアセット', 'First Date Kit':'月白のギフトセット',
    'The Après Muse Collection':'月白のネイル', 'Nail art inspired by the glamour of vintage après-ski.':'冬の夜に映える、薄紫と銀のネイルアート。',
    'As seen in':'季節の色見本', 'Our services':'施術メニュー',
    'Our expert nail artists are trained in The Townhouse Way to deliver flawless treatments, every time.':'爪の形と色を相談しながら、手元に合うコースを選べます。',
    'View all services':'すべてのメニュー', 'Express':'エクスプレス', 'Signature':'シグネチャー',
    'Luxury':'ラグジュアリー', 'Extensions':'長さ出し', '25-35 min':'25〜35分', '30-65 min':'30〜65分',
    '45-75 min':'45〜75分', '70-125 min':'70〜125分', 'Shop the collection':'ネイルケアを選ぶ',
    'Shop all':'商品をすべて見る', 'Add to cart':'バッグに追加', 'Adding':'追加中', 'Added':'追加しました',
    'UV Top Coat Polish 14ml':'トップコート 14ml', 'Townhouse Cuticle Oil 9.5ml':'ネイルオイル 9.5ml',
    'Townhouse Cream #1 200ml':'ハンドクリーム 200ml', 'Base Coat Polish 14ml':'ベースコート 14ml',
    'Festive Cuticle Oil Bauble':'ネイルオイル ギフト',
    'Up to 14 days of high shine':'透けるようなツヤ', '21-free and 100% vegan':'色を重ねる',
    'Designed for effortless application':'塗りやすいブラシ', 'THE FLAWLESS FORMULA':'NAIL COLOUR',
    'Performance,':'光を重ねる、', 'perfected.':'指先に。',
    'Developed with the expertise behind millions of manicures, Flawless Polish brings salon quality performance home.':'薄く重ねるたびに色が深まる、サロンのネイルカラーです。',
    'A gel-like finish with long lasting wear, designed to stay glossy for up to 14 days.':'爪の表面に光がすっと流れるような、なめらかな仕上がり。',
    'A considered formula that is 21-free, vegan and cruelty free, and made in Europe.':'一度塗りは軽く、二度塗りで奥行きのある色に変わります。',
    'Our bespoke curved brush follows the shape of the nail for smoother, neater application and a flawless finish.':'爪の輪郭に合わせて、根元から先端まで薄く塗り広げます。',
    'Loved by our clients':'手元のケア手帖', '★':'◇', '4.8':'6', 'Rated excellent':'ケアの基本', '12,000+ reviews':'6つのヒント',
    'I had an amazing experience at Townhouse Nails! I got a Gel X manicure and I couldn’t be happier with the results':'爪の先端は左右から中心へ向けて、やすりを一定方向に動かします。',
    'Fernanda':'形を整える',
    'I love Townhouse! Elisa is the best; so professional and patient, and incredibly talented.':'オイルは爪の輪郭に少しずつ置き、指先でやさしくなじませます。',
    'Hana':'うるおい',
    'I went to Townhouse last night and I must say WOW! From the aesthetic, atmosphere, cleanliness it definitely checked all my boxes.':'色を選ぶときは室内照明と自然光の両方で見比べると、印象の違いが分かります。',
    'Jameela':'色選び',
    'I had an amazing experience! Diana is truly the best nail technician. She is professional, friendly, and incredibly talented.':'ベースコートを薄く塗り、カラーを少量ずつ重ねると厚みを抑えられます。',
    'Katherine':'薄く重ねる',
    'I’m so happy with my experience at Townhouse! I got a Gel Extension Russian Manicure and the attention to detail was amazing—my nails look flawless':'短い爪では、線や箔を爪先に寄せると全体がすっきり見えます。',
    'Hunter, my nail artist and Townhouse shift lead was not only talented and kind, she was knowledgeable and professional.':'仕上げのトップコートは爪の先端にも薄く回し、十分に乾かします。',
    'Zay':'仕上げ',
    'Founded to':'手元に向き合う、', 'raise the standard.':'静かな時間。',
    '“My vision was simple: to redefine the nail salon experience and set a new standard for excellence.”':'「毎日見る手元だから、色もかたちも、その人に合わせたい。」',
    'Juanita Huber-Millet':'sui nail atelier', 'Founder & Creative Director':'アトリエのコンセプト',
    'Luxury nail care & salon-grade treatments across the UK & US.':'東京・神奈川の予約制ネイルアトリエ。ネイルケアとデザインを提案します。',
    'App Store':'予約案内', 'Google Play':'店舗案内', 'Manicures':'マニキュア', 'Pedicures':'ペディキュア',
    'Nail Art':'ネイルアート', 'All Services':'施術メニュー', 'Refer a Friend':'ギフトのご案内',
    'Company':'アトリエ', 'Careers':'アトリエについて', 'FAQs':'よくある質問', 'FAQ':'よくある質問',
    'Gender Pay Gap Report 2024':'アトリエの方針', 'Gender Pay Gap Report 2025':'サービスのご案内',
    'Franchise':'グループのご案内', 'Join the list':'新作のお知らせ',
    'Get £10 off your first booking with code FIRST10.':'ニュースレターの登録画面をお試しいただけます。',
    'Email address':'メールアドレス', '© 2026 Townhouse Group Ltd.':'© 2026 sui nail atelier',
    'Privacy':'プライバシー', 'Terms':'ご利用案内', 'Your Selection':'バッグ', 'Your flawless favorites would look good here':'バッグに商品が入っていません。',
    'Compare Products':'商品を比較', 'Price':'価格', 'SKU':'品番', 'Add Product':'商品を追加',
    'Skip to content':'本文へ', 'Search products...':'商品を検索', 'Quick view':'商品を詳しく見る',
    'Featured products':'おすすめ商品', 'Featured products carousel':'商品カルーセル', 'Next':'次へ', 'Prev':'前へ',
}
PRICES = {'£8.40':'¥1,540','£12.00':'¥2,200','£8.75':'¥1,650','£12.50':'¥2,350','£11.20':'¥2,100','£16.00':'¥3,000','£19.60':'¥3,850','£28.00':'¥5,500','£21.00':'¥4,200'}
TEXT.update(PRICES)

IMAGES = {
    'Townhouse_wordmark_black_RGB-PNG_1.png':'wordmark.png',
    'APRES_MUSE_WEBSITE_HERO.jpg':'hero.webp',
    'logo01_d7388d12-c4a7-4df5-a9dc-450ee5c70a36.webp':'mark-1.webp',
    'logo02.webp':'mark-2.webp', 'logo03_b513cf5c-5354-4abd-ace4-b33b61ccb81f.webp':'mark-3.webp',
    'logo04.webp':'mark-4.webp','logo05_fc4d7074-0d62-417a-8873-c0450706643d.webp':'mark-5.webp',
    'logo06.webp':'mark-6.webp','logo07_4dfca828-b18a-4ad8-a7ff-a374fccd3b5e.webp':'mark-7.webp','logo08.webp':'mark-8.webp',
    'Express.png':'service-1.webp','Signature.png':'service-2.webp','Luxury.png':'service-3.webp','Polish_Change.png':'service-4.webp',
    'Edinburgh_Fringe.jpg':'service-3.webp',
    'TOWNHOUSE_COFFEE_BREAK_PDP_f7e6a7c6-ffb0-4518-ac95-8bf78abd5721.png':'product-6.webp',
    'TOWNHOUSE_EVERYDAY_ESSENTIALS_PDP_fa8bde6a-00e2-4e79-9c9b-59026fce450d.png':'product-6.webp',
    'TOWNHOUSE_FIRST_DATES_PDP_517261e7-8e80-4d0b-8755-a608924e9b7d.png':'product-5.webp',
    'UV_TOP_COAT_1_fce06e61-c179-45bf-840e-032f4b005844.png':'product-1.webp',
    'CUTICLEOIL1_c3e9727c-98de-46a8-b313-76d1e9def310.png':'product-2.webp',
    'CREAM200ML1_6c0047bd-ddd4-4238-bf85-a40292147b69.png':'product-3.webp',
    'Basecoat1_30a1cf08-ba3e-49c1-b5e3-12b092f88bc8.png':'product-4.webp',
    'TOWNHOUSECUTICLEOILXMASPDP-NEW_1_1.jpg':'product-5.webp',
    'Glazed_Milkshake_1.png':'product-1.webp','Our_story_2.png':'portrait.webp',
    'light-logo.png':'wordmark-light.png','play-btn.png':'demo-footer.webp',
}
ALT = {
    'hero.webp':'薄紫とシルバーで仕上げた冬のネイル',
    'portrait.webp':'アトリエのネイルアーティストをイメージした写真',
    'wordmark.png':'sui nail atelier','wordmark-light.png':'sui nail atelier',
    'product-1.webp':'トップコート','product-2.webp':'ネイルオイル','product-3.webp':'ハンドクリーム',
    'product-4.webp':'ベースコート','product-5.webp':'ネイルオイル ギフト','product-6.webp':'デイリーケアセット',
}
PRODUCT_SLUGS = {'th-uv-top-coat-polish','townhouse-cuticle-oil-9-5ml','townhouse-cream-1-200ml',
                 'th-base-coat-polish','festive-cuticle-oil-bauble','everyday-essentials-kit'}
RGB = {'229,208,177':'204,213,239','245,192,181':'188,203,235','255,208,189':'204,213,239','253,249,245':'245,247,253','74,63,58':'46,55,80','31,31,31':'28,36,57','247,210,192':'219,225,244','251,229,218':'234,239,251'}
HEX = {'#fbf1ee':'#edf1fc','#fffcf9':'#f8faff','#f7d2c0':'#dbe1f4','#ffd0bd':'#ccd5ef','#fdf9f5':'#f5f7fd','#fbe5da':'#eaeffb','#4a3f3a':'#2e3750','#efe9e5':'#e7eaf5','#fff8f5':'#f6f8fd'}
ATTR = re.compile(r'(\s)([\w:-]+)\s*=\s*(["\'])(.*?)\3', re.S)


def localize_color(css):
    css = re.sub(r'(?<!\d)\d{1,3},\s*\d{1,3},\s*\d{1,3}(?!\d)', lambda m: RGB.get(m[0].replace(' ', ''), m[0]), css)
    return re.sub(r'#[a-f\d]{6}\b', lambda m: HEX.get(m[0].lower(), m[0]), css, flags=re.I)


def localized_link(href):
    url = urlsplit(href)
    path = url.path
    if href.startswith(('#', 'javascript:')) or href == '/':
        return href
    if 'booking.' in url.netloc or 'zenoti.' in url.netloc or any(k in path for k in ('events','group-packages','franchising')):
        return '/booking/'
    if path.startswith('/products/') and path.rsplit('/',1)[-1] in PRODUCT_SLUGS:
        return '#' + path.rsplit('/',1)[-1]
    if path.startswith(('/products/', '/collections/')) or 'colour-library.' in url.netloc:
        return LINK['ingredients'] if 'colour-library.' in url.netloc else LINK['collection']
    if path == '/pages/services':
        return LINK['services']
    if path == '/pages/townhouse-look-book':
        return LINK['ingredients']
    if any(k in path for k in ('faq','privacy','terms','refer-a-friend')):
        return LINK['tips']
    if path in ('/search','/cart'):
        return href if not url.netloc else path
    return LINK['about']


class LocalizedPage(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=False)
        self.parts = []
        self.raw = None

    def start(self, name, attrs):
        attrs = dict(attrs)
        picture = None
        if name in ('img','source'):
            hinted = attrs.get('data-srcset') or attrs.get('src') or attrs.get('srcset', '')
            if hinted:
                basename = urlsplit(hinted.split()[0]).path.rsplit('/', 1)[-1]
                picture = IMAGES[basename]
                if picture == 'hero.webp' and ('md:hidden' in attrs.get('class', '').split() or 'max-width' in attrs.get('media','')):
                    picture = 'hero-mobile.webp'

        def replace(match):
            lead, key, quote, old = match.groups()
            value = unescape(old)
            new = value
            if picture and key in ('src','srcset','data-srcset') and not (key == 'src' and value.endswith('placeholder.svg')):
                new = '/assets/' + picture
            elif picture and key == 'alt':
                new = ALT.get(picture, ALT.get('hero.webp') if picture == 'hero-mobile.webp' else TEXT.get(value, ''))
            elif key == 'data-compare-image':
                ref = urlsplit(value).path.rsplit('/', 1)[-1]
                if ref in IMAGES:
                    new = '/assets/' + IMAGES[ref]
            elif key in ('data-compare-title','data-compare-price'):
                new = TEXT.get(value, value)
            elif key == 'data-free-threshold':
                new = '4000'
            elif key == 'data-locked-message':
                new = '商品選択のデモです。'
            elif key == 'data-unlocked-message':
                new = '商品選択のデモです。'
            elif key == 'lang':
                new = 'ja'
            elif key == 'href' and name == 'a':
                new = localized_link(value)
            elif key == 'href' and name == 'link' and attrs.get('rel') == 'canonical':
                new = ORIGIN + '/'
            elif key == 'href' and name == 'link' and 'favicon_townhouse' in value:
                new = '/assets/atelier-mark.webp'
            elif key == 'content' and name == 'meta':
                field = attrs.get('property') or attrs.get('name')
                if field in ('og:title','twitter:title','og:site_name'):
                    new = 'sui nail atelier'
                elif field in ('description','og:description','twitter:description'):
                    new = '東京と神奈川を舞台にしたネイルアトリエ。施術メニュー、ネイルケア、予約を体験できるコンセプトサイト。'
                elif field == 'og:url':
                    new = ORIGIN + '/'
            elif key in ('placeholder','title','data-title') or (key == 'aria-label' and value not in ('Search','Cart','Bag')):
                new = TEXT.get(value,value)
            elif key == 'style':
                new = localize_color(value)
            return match[0] if new == value else f'{lead}{key}={quote}{escape(new, quote=True)}{quote}'

        self.parts.append(ATTR.sub(replace, self.get_starttag_text()))

    def handle_starttag(self, name, attrs):
        if name in ('script','style'):
            self.raw = name
        self.start(name, attrs)

    def handle_startendtag(self, name, attrs):
        self.start(name, attrs)

    def handle_endtag(self, name):
        if self.raw == name:
            self.raw = None
        self.parts.append(f'</{name}>')

    def handle_data(self, data):
        key = data.strip()
        if self.raw == 'style':
            data = localize_color(data)
        elif self.raw == 'script':
            data = data.replace('Unavailable', 'ご利用いただけません').replace('Sold out', '売り切れ').replace('Something went wrong. Please try again.', '時間をおいて、もう一度お試しください。')
            data = data.replace('£{{amount}}', '¥{{amount_no_decimals}}').replace('£0.00 GBP','¥0 JPY')
        elif key in TEXT:
            left = len(data) - len(data.lstrip())
            data = data[:left] + escape(TEXT[key]) + data[left+len(key):]
        elif key.startswith('Townhouse was founded by '):
            data = 'sui nail atelier は、爪の長さや色を相談しながら過ごせるネイルサロンのコンセプトです。肌に合う色や無理なく続けられるケアを提案します。'
        elif key.startswith('Bag') and '(0)' in key:
            data = data.replace('Bag', 'バッグ')
        self.parts.append(data)

    def handle_entityref(self, name):
        self.parts.append('&'+name+';')

    def handle_charref(self, name):
        self.parts.append('&#'+name+';')

    def handle_decl(self, name):
        self.parts.append('<!'+name+'>')

    def handle_comment(self, data):
        self.parts.append('<!--'+data+'-->')


def main():
    dist = ROOT/'dist'
    if dist.exists():
        shutil.rmtree(dist)
    shutil.copytree(ROOT/'site', dist)
    source = (ROOT/'theme/index.source.html').read_text()
    for old, new in {
        'Luxury nail care &amp; salon-grade treatments across the UK &amp; US.': TEXT['Luxury nail care & salon-grade treatments across the UK & US.'],
        'Founder &amp; Creative Director': TEXT['Founder & Creative Director'],
    }.items():
        source = source.replace(old, new)
    page = LocalizedPage()
    page.feed(source)
    page.close()
    (dist/'index.html').write_text(''.join(page.parts))
    custom = dist/'cdn/shop/t/7/assets/custom.css'
    custom.write_text(localize_color(custom.read_text()))


if __name__ == '__main__':
    main()
