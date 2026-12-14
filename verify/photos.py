from PIL import Image
from bs4 import BeautifulSoup
from pathlib import Path
page=BeautifulSoup(Path('index.html').read_text(),'html.parser')
photos=page.select('main .photo')
assert len(photos)==6 and len(page.select('[data-credits] li'))==len(photos)
for link,credit in zip(photos,page.select('[data-credits] li')):
    assert credit.select_one('a[href^="https://commons.wikimedia.org/wiki/File:"]') and credit.select_one('a[href^="https://creativecommons.org/licenses/"]')
    original=Path(link['href'])
    with Image.open(original) as im:
        im.load(); print(original,im.size)
        assert im.width>=7680 and im.height>=4320
    for src in link.img['srcset'].split(','):
        file,width=src.strip().split()
        with Image.open(file) as im:
            assert im.width==int(width[:-1])<7680 and Path(file).stat().st_size < original.stat().st_size
            im.verify()
for item in page.select('article'):
    for variant in ['wide','mobile']:
        with Image.open('assets/'+item['id']+'-'+variant+'.webp') as im: im.verify()
print('aircraft image sizes and credits verified')
