# 글꼴 줄이기: 게임 글에 나오는 글자만 담은 작은 글꼴을 font/에 만든다. 글을 고쳐 새 글자가 생기면 다시 돌린다.
# 쓰는 법: python tools/font.py 원본폴더   (원본: github.com/google/fonts 의 ofl/jua, ofl/ibmplexsanskr. fonttools와 brotli 필요)
# python tools/font.py --check   지금 글꼴에 빠진 글자가 있는지만 본다
import sys, glob, os
from fontTools import subset
from fontTools.ttLib import TTFont

os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
text = set(map(chr, range(0x20, 0x7f)))
for f in ['index.html'] + glob.glob('clash/*.js') + glob.glob('clash/*.css') + glob.glob('game/*.js'):
    text |= set(open(f, encoding='utf-8').read())
text = {c for c in text if ord(c) >= 0x20}
FONTS = {'jua': 'Jua-Regular.ttf', 'plex': 'IBMPlexSansKR-Regular.ttf', 'plex6': 'IBMPlexSansKR-SemiBold.ttf'}

if sys.argv[1:] == ['--check']:
    bad = 0
    for k in FONTS:
        miss = sorted(c for c in text - set(map(chr, TTFont(f'font/{k}.woff2').getBestCmap())) if '\uac00' <= c <= '\ud7a3')
        bad += len(miss); print(k, '빠진 한글', len(miss), ''.join(miss))
    sys.exit(bool(bad))
for k, f in FONTS.items():
    src = next(p for p in glob.glob(sys.argv[1] + '/*.ttf') if p.endswith(f))
    o = subset.Options(); o.flavor = 'woff2'; o.layout_features = ['kern', 'liga', 'mark', 'ccmp']; o.hinting = False; o.name_IDs = ['*']
    font = subset.load_font(src, o); s = subset.Subsetter(o); s.populate(text=''.join(text)); s.subset(font)
    for r in font['name'].names:   # 줄인 글꼴은 원래 이름을 쓰지 않는다(OFL의 이름 규칙). 저작권과 라이선스 글은 그대로 둔다
        if r.nameID in (1, 3, 4, 6, 16): r.string = 'DoongdoongSub-' + k
    subset.save_font(font, f'font/{k}.woff2', o); print(k, len(font.getBestCmap()), '자', os.path.getsize(f'font/{k}.woff2') // 1024, 'KB')
