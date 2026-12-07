"""Read public headlines and source links only. No article bodies or generated news."""
from datetime import datetime, timedelta
from email.utils import parsedate_to_datetime
from hashlib import sha256
from html import unescape
import re
from urllib.parse import urljoin, urlsplit
from xml.etree import ElementTree as ET
from zoneinfo import ZoneInfo

TZ = ZoneInfo('Asia/Shanghai')
SOURCES = {
    'cflp': ('中国物流与采购联合会', 'https://www.chinawuliu.com.cn/'),
    'cnss': ('海事服务网', 'https://www.cnss.com.cn/'),
    'cns': ('中国新闻网', 'https://www.chinanews.com.cn/rss/finance.xml'),
    'dive': ('Supply Chain Dive', 'https://www.supplychaindive.com/feeds/news/'),
    'loadstar': ('The Loadstar', 'https://theloadstar.com/feed/'),
    'unctad': ('联合国贸发会议', 'https://tft.unctad.org/en/feed/'),
}
TOPICS = [
    ('仓储与库存', r'仓储|库存|仓库|海外仓|配送中心|warehouse|inventory|fulfillment|distribution center'),
    ('贸易与合规', r'关税|海关|贸易壁垒|出口管制|通关|关务|进出口|保税|原产地|tariff|customs|trade facilitation|sanction|export control|trade polic|cotton.origin'),
    ('运输成本', r'运价|运费|燃油附加费|附加费|freight cost|freight rate|spot rate|box rate|surcharge|fuel cost|\bBAF'),
    ('海运与港口', r'海运|航运|船用|集装箱|船公司|港口|港区|码头|运河|货轮|班轮|maritime|shipp?ing|ocean freight|container|vessel|\bports?\b|congestion|suez|panama canal'),
    ('物流与交付', r'货运|物流|空运|快递|冷链|中欧班列|公路运输|铁路运输|多式联运|freight|logistic|shipper|trucking|transport|delivery|parcel|distribution'),
    ('原材料', r'原材料|电解铜|铜价|铝价|钢材|铁矿石|锂价|碳酸锂|稀土|原油|航空燃料|大宗商品|raw material|copper|lithium|steel price'),
    ('供应与采购', r'供应链|产业链|采购|供应商|外贸|跨境电商|产能|制造业|供货|supply chain|supplier|sourcing|procurement|importer|manufactur'),
]
SKIP = re.compile(r'走访|培训|研修|大会通知|会议通知|关于召开|招聘|论坛|年会|征文|获奖|management course|coordination meeting|webinar|sponsored|advertorial', re.I)


def clean(value):
    return ' '.join(unescape(re.sub(r'<[^>]+>', '', value)).replace('\u200b', '').split())


def headlines(key, text):
    if key == 'cflp':
        matches = re.findall(r'<a\b[^>]*?href="(/(?:xsyj|zixun|zcfg|lhhzq)/(\d{6})/(\d{2})/\d+\.shtml)"[^>]*?title="([^"]+)"', text, re.I)
        if not matches:
            raise ValueError('Missing dated logistics links')
        for url, ym, d, title in matches:
            yield title, url, ym[:4]+'-'+ym[4:]+'-'+d
    elif key == 'cnss':
        rows = re.findall(r'<li class="news-list-li">(.*?)</li>', text, re.S)
        if not rows:
            raise ValueError('Missing maritime news list')
        for row in rows:
            link = re.search(r'<a\s+href="(/html/cnss/[^"]+\.html)"', row)
            title = re.search(r'<p class="text-title">(.*?)</p>', row, re.S)
            stamp = re.search(r'<span class="time[^"]*">\s*(\d{4}/\d{2}/\d{2})', row)
            if link and title and stamp:
                yield title[1], link[1], stamp[1].replace('/', '-')
    else:
        nodes = ET.fromstring(text).findall('./channel/item')
        if not nodes:
            raise ValueError('Missing RSS items')
        for node in nodes:
            try:
                stamp = parsedate_to_datetime(node.findtext('pubDate', ''))
                if not stamp.tzinfo:
                    continue
                yield node.findtext('title', ''), node.findtext('link', ''), stamp.astimezone(TZ).isoformat(timespec='seconds')
            except (ValueError, TypeError, OverflowError):
                continue


def parse(key, text, now):
    label, base = SOURCES[key]
    result = {}
    for raw, link, stamp in headlines(key, text):
        title = clean(raw)
        topic = next((name for name, pattern in TOPICS if re.search(pattern, title, re.I)), None)
        if not topic or SKIP.search(title) or not 5 <= len(title) <= 220 or not link.strip():
            continue
        try:
            published = datetime.fromisoformat(stamp)
            if not published.tzinfo:
                published = published.replace(tzinfo=TZ)
            url = urljoin(base, link.strip())
            parts = urlsplit(url)
            if parts.scheme != 'https' or parts.netloc != urlsplit(base).netloc or parts.path == '/':
                continue
        except ValueError:
            continue
        if published > now or published < now - timedelta(days=45):
            continue
        uid = key+'-'+sha256(parts.path.encode()).hexdigest()[:16]
        if key == 'unctad':
            slug = parts.path.strip('/').split('/')[-1]
            if re.fullmatch('[a-z0-9-]+', slug):
                uid = 'unctad-'+slug
        item = dict(id=uid, category='news', date=stamp[:10], title=title, topic=topic,
                    summary='', source=[label, url], publisher=key)
        if len(stamp)>10:
            item['publishedAt'] = stamp
        result[uid] = item
    return sorted(result.values(), key=lambda x:x.get('publishedAt', x['date']), reverse=True)[:8]


def title_key(title):
    return re.sub(r'[\W_]+', '', title.casefold())


def collect(fetch, now, previous):
    checks = dict(previous)
    items = []
    failures = []
    for key, (label, url) in SOURCES.items():
        try:
            stories = parse(key, fetch(url), now)
        except Exception as exc:
            print(f'::warning::News feed {key} unavailable ({type(exc).__name__})')
            failures.append(key)
            continue
        checks[key] = now.isoformat(timespec='seconds')
        print(f'{label}: {len(stories)} relevant headlines')
        items.extend(stories)
    if len(failures) == len(SOURCES):
        raise ValueError('All industry feeds unavailable')
    return items, checks
