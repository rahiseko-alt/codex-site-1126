"""Apply the Japanese content and palette to the captured EVER homepage."""
from html import escape, unescape
from html.parser import HTMLParser
from pathlib import Path
import re
import shutil
from urllib.parse import quote, unquote, urlsplit

ROOT = Path(__file__).resolve().parent.parent
ORIGIN = 'https://aoi-beauty-atelier.kkoheikosehira.chatgpt.site'
HERO_TITLE = ('細部に宿る、', '美しさ。')
TEXT = {
    'Ever Beauty In Every Detail':'aoi beauty atelier｜東京のビューティーサロン',
    'MENU':'メニュー', 'FACEBOOK':'アトリエ', 'INSTAGRAM':'デザイン',
    'Lash Extension':'まつ毛エクステ', 'Keratiné Filler Lift':'まつ毛リフト', 'Stem Cell Lash Regrowth':'まつ毛ケア',
    'Brow Bomber':'眉スタイリング', 'Brow & Face Threading':'顔・眉のスレッディング',
    'Manicure':'マニキュア','Nail Art':'ネイルアート','Pedicure':'ペディキュア','Waxing':'ワックスケア',
    'Semi Permanent Make Up':'メイク相談','Everbody':'ボディケア',
    '/ OUR STORY':'/ アトリエについて','/ JOURNAL':'/ ジャーナル','/ LOCATION':'/ アクセス','/ SERVICES':'/ 施術メニュー',
    'FOR BOOKING':'ご予約について','/ SCHEDULE VIA WHATSAPP':'/ 予約を見る','/ SCHEDULE VIA CALL':'/ 日時を選ぶ',
    'CONTACT US':'お問い合わせ','MAKE AN APPOINTMENT':'予約を見る',
    'Scroll to explore':'スクロールして見る',
    '“ Your beauty is celebrated through every precise touch. ”':'「一つひとつの手仕事が、あなたらしさを引き立てる。」',
    'the art of Understated Beauty':'さりげない美しさを',
    'Every detail is designed with care to enhance your natural beauty without losing authenticity.':'もともとの表情を大切にしながら、細部を丁寧に整えていきます。',
    'BEAUTY IN EVER DETAILS':'細部に宿る美しさ',
    'Lashes that sit effortlessly, yet make all the difference. Design to flatter the natural shape of your eyes, each set is applied with precision—whether soft and subtle or full and bold. Light as air, lasting as long as you need.':'目元の形に合わせてカールと長さを選び、やわらかい印象からくっきりした仕上がりまで整えます。',
    'Treatment':'施術メニュー',
    'Brows, but better. Subtle lifts, soft arches, and defined lines—crafted to frame your face naturally. From threading and waxing to the signature brow bomber, each technique is tailored to create balance without looking overdone.':'自然な毛流れを見ながら、やわらかいアーチと輪郭を整えます。スレッディングやワックスから選べます。',
    'Brow Wax':'眉ワックス',
    'Nails that feel as good as they look. Clean finishes, soft edges, and lasting polish—whether you prefer a classic manicure or something more intricate. Each nail set is designed to keep your nails strong and healthy.':'爪の形と使い方に合わせて、単色から繊細なアートまで仕立てます。',
    'Smooth skin without distress. Gently and effective. Our best treatment are designed to leave your skin soft. Particularly from brows to body, every section is quick, precise, and tailored to your comfort.':'顔からボディまで、部位と肌の状態に合わせたワックスケア。施術する範囲は当日相談できます。',
    'Brow Waxing':'眉のワックスケア','Body Waxing':'ボディワックス','Face Waxing':'フェイスワックス',
    'Beauty that stays with you. Expertly applied semi-permanent makeup enhances your natural features with subtle definition. From microblading to soft lip tinting, every stroke is placed with care for a look that lasts.':'顔立ちや肌の色に合わせ、リップと眉の色や輪郭を相談できます。',
    'Special Guest: HOW Korea':'メイクの相談','Lips Blush':'リップカラー相談','Semi Permanent Eyebrow':'眉メイク相談',
    'Quiet luxury for your body. Sculpting, shaping, and releasing tension. Our signature lymphatic drainage ritual are designed to bring you back to center. Gentle yet effective, with proven results that help you feel where true wellness lives.':'ゆっくりとした手技で、肩や背中をいたわるひととき。お好みの強さや気になる部位を相談できます。',
    'Prenatal Calm for Mama':'施術前のご相談','Wood Sculpt':'ボディトリートメント','Signature Lymphatic Massage':'アトリエのボディケア',
    'ENDLESS POSSIBILITY WITH':'自分に合うケアを','PERSONALISED':'一人ひとりに','SERVICES':'施術メニュー',
    'At EVER, no detail is overlooked. Each service is carefully crafted to complement your natural features—because true beauty is personal':'日常の過ごし方やなりたい印象を伺い、その人に合ったメニューをご提案します。',
    'CHECK ALL SERVICES':'施術をすべて見る','Your Moment of Glow':'自分を整える時間を','Begins Here':'ここから',
    'Let’s make this about you. A quiet moment for thoughtful treatments designed to restore balance and highlight your natural charm. Because feeling good starts here.':'東京のアトリエで、目元と手元を丁寧に。ご来店前に、予約の流れをご覧いただけます。',
    'FIND US':'アクセス','Frequently Asked Questions':'よくある質問',"Didn't find the answer to your question?":'気になることはありますか？',
    'Send it to us by chat. We will be happy to answer you!':'施術を選ぶ前に、予約デモで流れを確認できます。','Contact':'お問い合わせ',
    'What type of payment is accepted?':'どの支払い方法に対応していますか？',
    'We accept all kinds of payments, but we do prefer cashless for smoother and faster transactions.':'架空のサロンを紹介するデモのため、決済は行いません。',
    'Where is Ever House located? What are the opening hours?':'アトリエの場所と営業時間は？',
    'Please refer to this':'受付の例は', 'link':'予約デモ','to see each one of salon’s operational hour':'で確認できます。',
    'Why do some people say having treatments at Ever is more expensive?':'施術の前に相談できますか？',
    'It is my first time at Ever, what information should I know?':'初めての際に準備することは？',
    'How can I shorten my treatment time?':'当日はどのように来店すればよいですか？',
    'What determines how long the treatment time?':'施術時間はどのように決まりますか？',
    'Company':'アトリエ','HOME':'トップ','OUR STORY':'アトリエについて','JOURNAL':'ジャーナル',
    'SERVICE':'施術メニュー','LOCATIONs':'アクセス','SCHEDULE AN APPOINTMENT':'予約を見る',
    'ChAT WITH CONSULTANT':'ご相談','Follow Us':'デザイン',
    '© 2025 LIT GROUP INDONESIA. All rights reserved.':'© 2026 aoi beauty atelier',
    'Website Build By':'サイトについて','The Carrot Cake Studio':'aoi beauty atelier',
    'Privacy Policy':'プライバシー','Terms of Service':'ご利用案内','Cookies Settings':'Cookie設定',
    'Explore Every Detail of EVER':'aoiの施術をみる',
}

PREFIX_TEXT = {
    'a. We do not take shortcuts in our service':'a. 希望する形や色を伺い、施術内容を一緒に選びます。',
    'b. We do not take shortcuts in our products':'b. 肌が敏感な方は、使用する素材について事前にご相談ください。',
    'c. We take pride in giving':'c. 施術の流れと所要時間の目安を、ご案内時にお伝えします。',
    'a. There are two types of therapists':'a. ご希望のメニューと気になる点をお伝えください。',
    'b. We do Patch Test':'b. 肌に合わない素材がある場合は、施術前に確認します。',
    'c. We offer weekly retouch':'c. 前回のデザインが分かる写真があると相談しやすくなります。',
    'd. We love feedbacks.':'d. 仕上がりのお好みは、色や長さの例と一緒にお伝えください。',
    'e. We offer Home Services':'e. 予約デモで、ご希望の日時を選べます。',
    'i.) Come with clean face':'目元の施術では、目元のメイクを落としてからお越しください。',
    'ii.) Have an idea':'ご希望のイメージがある方は、参考写真をお持ちください。',
    'iii.) Minimize interruptions':'施術中はゆったりお過ごしください。',
    'i.) The quality and quantity':'まつ毛や爪の状態、施術範囲に応じて時間が変わります。',
    'ii.) Fluttering eyes':'片目ずつ仕上げる場合があります。',
    'Not all clients can close':'目の開閉で気になることがあれば、施術前にお知らせください。',
    'iii.) Interruptions':'休憩が必要な際は、お声がけください。',
    'No Phone calls, taking videos':'施術中の撮影や通話はご遠慮ください。',
    'iv.) The type of treatments':'選ぶデザインやオフの有無でも、所要時間は変わります。',
}

PALETTE = {'#96846f':'#526759','#9b754d':'#61765e','#7a6047':'#3f574b','#9b764e':'#4e664b','#f9f6f1':'#f2f5ee','#fafafa':'#f7f8f3','#f0e9dc':'#e8efe6'}
LOGOS = {693:'aoi',1602:'aoi brows',1527:'aoi body',1598:'aoi make',1620:'aoi nails',2477:'aoi atelier',1371:'aoi wax',1477:'aoi lash',1412:'aoi wax',1744:'aoi atelier'}
BRANDS = ('lash','brow','nails','wax','spmu','body','house')
ALT = {'hero.webp':'目元を整えたアトリエのイメージ','hero-mobile.webp':'目元を整えたアトリエのイメージ','access-portrait.webp':'白い椿を頬に添えた女性のポートレート','portrait.webp':'やわらかい窓辺の光に包まれた人物'}
ALT.update({
    'gallery-1.webp':'横から見たまつ毛の施術風景',
    'gallery-2.webp':'鏡を使って眉の仕上がりを確認する場面',
    'gallery-3.webp':'真上から見たネイルの色見本と手元',
    'gallery-4.webp':'ワックスケアの道具を準備する手元',
    'gallery-5.webp':'鏡の前でリップカラーを相談する二人',
    'gallery-6.webp':'奥行きのある室内でボディケアを行う施術者',
    'gallery-7.webp':'サロンの受付を人が通り過ぎる様子',
    'gallery-8.webp':'石の上に置いたケア用品と枝葉',
    'closing-poster.webp':'窓に目を向ける女性の横顔',
})
SECTIONS = {'section_layout468':'services', 'section_layout517':'access', 'section_header80':'story'}
ATTR = re.compile(r'(\s)([\w:-]+)\s*=\s*(["\'])(.*?)\3',re.S)
BG = re.compile(r"""url\(\s*(?:"([^"]+)"|'([^']+)'|([^)]*))\s*\)""")


def media(url):
    if not url or url.startswith('data:'):
        return url
    path = unquote(urlsplit(url).path).lower()
    if path.endswith(('.js','.css','.otf','.ttf','.woff','.woff2','.svg')):
        return url
    if 'transcode.' in path:
        stem = 'care' if 'personalized' in path else 'closing'
        return f'/assets/{stem}.{path.rsplit(".",1)[-1]}'
    if 'poster-000' in path:
        return '/assets/care-poster.webp' if 'personalized' in path else '/assets/closing-poster.webp'
    if 'logo_ever' in path:
        label = re.search(r'logo_ever\s*(lash|brow|nails|wax|spmu|body|house)',path)
        return '/assets/logo-' + (label[1] if label else 'house') + '.webp'
    if 'logogram' in path:
        return '/assets/icon.png'
    if 'homepage 2 sub brands' in path:
        n = 1 if 'landscape-01' in path else 2 if 'sub brands-02' in path else (int(re.search(r'landscape-(\d+)',path)[1])+1)
        return f'/assets/gallery-{n}.webp'
    if 'homepage 4 sub brands' in path:
        n, angle = map(int, re.search(r'sub brands (\d).*?-(\d{2})(?:-p-\d+)?\.[^.]+$',path).groups())
        series = 'gallery' if angle % 2 == 0 else 'service'
        return f'/assets/{series}-{n}.webp'
    if 'sub-brands-ever' in path or 'sub-brands-' in path:
        for i, name in enumerate(BRANDS,1):
            if path.endswith('ever'+name+'.avif'):
                return f'/assets/service-{i}.webp'
    if 'textureartboard' in path or 'texture-paper' in path:
        return '/assets/texture.webp'
    if 'logo potongan' in path:
        n = int(re.search(r'potongan-(\d+)',path)[1])-12
        wide = {1:'gallery-8', 4:'gallery-4', 6:'gallery-7', 8:'texture'}
        name = wide.get(n, f'tile-{n}')
        return f'/assets/{name}.webp'
    if 'homepage 7 cta' in path:
        return '/assets/access-portrait.webp'
    if 'ever model' in path:
        return '/assets/portrait.webp'
    if 'homepage mobile' in path:
        return '/assets/hero-mobile.webp'
    if 'main-header' in path:
        return '/assets/hero-desktop.webp'
    if 'homepage large' in path:
        return '/assets/hero-large.webp'
    if 'cover image' in path:
        return '/assets/hero.webp'
    if 'menu asset' in path:
        return '/assets/menu.gif'
    if 'pexel' in path:
        return '/assets/consultation.webp'
    raise ValueError(f'Unknown media: {url}')


def color_and_media(css):
    def replace_url(match):
        url = next(v.strip() for v in match.groups() if v is not None)
        return 'url("' + media(url) + '")' if url.startswith('/__assets/') else match[0]
    css = BG.sub(replace_url, css)
    return re.sub(r'#[a-fA-F\d]{6}\b',lambda m: PALETTE.get(m[0].lower(),m[0]),css)


def link(url):
    info = urlsplit(url)
    path = info.path
    if url.startswith('tel:') or 'whatsapp' in info.netloc:
        return '/booking/'
    if path.startswith('/services/'):
        course = path.rsplit('/',1)[-1]
        return '/booking/?course=' + quote('body-care' if course == 'ever-body' else course)
    if path == '/services' or 'instagram' in info.netloc:
        return '#services'
    if path in ('/about-us','/post'):
        return '#story'
    if path == '/location':
        return '#access'
    if info.netloc:
        return '/booking/'
    return url


def svg_logos(source):
    def replace(match):
        wrapper, width, height, original = match.groups()
        w, h = int(width),int(height)
        label = LOGOS.get(w)
        if not label:
            return match[0]
        return (wrapper + f'<text x="{w/2:g}" y="{h*.75:g}" fill="currentColor" text-anchor="middle" '
            f'font-family="Georgia, serif" font-size="{h*.94:g}" letter-spacing="{h*.065:g}">{label}</text></svg>')
    return re.sub(r'(<svg\b[^>]*viewbox="0 0 (\d+) (\d+)"[^>]*>)(.*?)</svg>',replace,source,flags=re.I|re.S)


class LocalizedPage(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=False)
        self.parts = []
        self.raw = None

    def start(self,name,attrs):
        attrs = dict(attrs)
        def replace(match):
            lead,key,quote_char,value = match.groups()
            old = unescape(value)
            new = old
            if key in ('src','srcset','data-poster-url','data-video-urls') and name in ('img','source','video','div'):
                if key == 'data-video-urls':
                    new = ','.join(media(part) for part in old.split(','))
                elif key == 'srcset':
                    new = media(old.split()[0])
                else:
                    new = media(old)
            elif key == 'href' and name == 'a':
                new = link(old)
            elif key == 'href' and name == 'link' and 'icon' in attrs.get('rel',''):
                new = media(old)
            elif key == 'href' and name == 'link' and attrs.get('rel') == 'canonical':
                new = ORIGIN + '/'
            elif key == 'data-src' and attrs.get('data-animation-type') == 'lottie':
                animation = urlsplit(old).path.lower()
                if animation.endswith(('_ever.logomotion.white.json', '_ever-logo.json')):
                    new = '/assets/aoi-wordmark-motion.json'
            elif key == 'lang':
                new = 'ja'
            elif key == 'content' and name == 'meta':
                field = attrs.get('property') or attrs.get('name')
                if field in ('og:title','twitter:title'):
                    new = TEXT['Ever Beauty In Every Detail']
                elif field in ('description','og:description','twitter:description'):
                    new = '東京を舞台にしたビューティーアトリエ。目元、眉、ネイル、ボディケアの日本向けコンセプトサイト。'
                elif field in ('og:image','twitter:image'):
                    new = ORIGIN+'/assets/hero.webp'
            elif key == 'style':
                new = color_and_media(old)
            elif key in ('alt','aria-label','title'):
                if key == 'alt' and name == 'img' and attrs.get('src'):
                    new = ALT.get(media(attrs['src']).rsplit('/',1)[-1],TEXT.get(old,''))
                else:
                    new = TEXT.get(old,old)
            return match[0] if new == old else f'{lead}{key}={quote_char}{escape(new,quote=True)}{quote_char}'
        tag = ATTR.sub(replace,self.get_starttag_text())
        tag_classes = attrs.get('class','').split()
        section_id = next((SECTIONS[c] for c in tag_classes if c in SECTIONS),None)
        if section_id and 'id' not in attrs:
            tag = tag[:-1] + f' id="{section_id}">'
        if name == 'img' and 'layout517_image' in tag_classes:
            # Keep the same photograph in the expanding frame, with an independently framed mobile source.
            tag = ('<picture style="display: contents">'
                   '<source media="(max-width: 767px)" srcset="/assets/access-portrait-mobile.webp">'
                   + tag + '</picture>')
        self.parts.append(tag)

    def handle_starttag(self,name,attrs):
        if name in ('script','style'):
            self.raw = name
        self.start(name,attrs)

    def handle_startendtag(self,name,attrs):
        self.start(name,attrs)

    def handle_endtag(self,name):
        if self.raw == name:
            self.raw = None
        self.parts.append(f'</{name}>')

    def handle_data(self,data):
        key = ' '.join(data.split())
        if self.raw == 'style':
            data = color_and_media(data)
        elif not self.raw and key == 'Beauty in every detail':
            # Keep each phrase together across browser line-breaking engines.
            data = ''.join(f'<span class="hero-title-phrase">{escape(phrase)}</span>' for phrase in HERO_TITLE)
        elif not self.raw:
            value = TEXT.get(key)
            if value is None:
                value = next((v for k,v in PREFIX_TEXT.items() if key.startswith(k)),None)
            if value is not None:
                left = len(data)-len(data.lstrip())
                end = len(data.rstrip())
                data = data[:left]+escape(value)+data[end:]
        self.parts.append(data)

    def handle_entityref(self,name):
        self.parts.append('&'+name+';')

    def handle_charref(self,name):
        self.parts.append('&#'+name+';')

    def handle_decl(self,name):
        self.parts.append('<!'+name+'>')

    def handle_comment(self,data):
        self.parts.append('<!--'+data+'-->')


def main():
    out = ROOT/'dist'
    if out.exists():
        shutil.rmtree(out)
    shutil.copytree(ROOT/'site',out)
    source = (ROOT/'theme/index.source.html').read_text()
    source = re.sub(r'&(?:nbsp|#160);','\u00a0',source)
    source = source.replace('Brow &amp; Face Threading','顔・眉のスレッディング')
    parser = LocalizedPage()
    parser.feed(svg_logos(source))
    parser.close()
    (out/'index.html').write_text(''.join(parser.parts))
    stylesheet = next(out.rglob('*webflow.shared*.css'))
    css = color_and_media(stylesheet.read_text()).replace(
        'Bradfordll, Georgia, sans-serif',
        'Bradfordll, Georgia, "Hiragino Mincho ProN", "Yu Mincho", "Noto Serif CJK JP", serif',
    )
    stylesheet.write_text(css + '\n' + (ROOT/'theme/typography.css').read_text())


if __name__ == '__main__':
    main()
