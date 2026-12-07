import unittest
from datetime import datetime
from industry_news import SOURCES, TZ, collect, parse, title_key

NOW = datetime(2026, 12, 7, 15, tzinfo=TZ)
RSS = """<rss><channel><item><title>物流运价动态</title>
<link>https://www.chinanews.com.cn/cj/2026/12-07/100.shtml</link>
<pubDate>Sun, 06 Dec 2026 23:00:00 +0000</pubDate></item></channel></rss>"""


class SourceTests(unittest.TestCase):
    def test_dates_and_filter(self):
        item = parse('cns', RSS, NOW)[0]
        self.assertEqual(item['date'], '2026-12-07')
        self.assertEqual(item['topic'], '运输成本')
        for before, after in [('www.chinanews.com.cn', 'example.org'), ('06 Dec', '08 Dec'),
                              ('物流运价动态', '文艺演出预告'), ('06 Dec', 'not a date')]:
            self.assertEqual(parse('cns', RSS.replace(before, after), NOW), [])
        self.assertEqual(title_key('物流 · 运价'), title_key('物流运价'))

    def test_outages(self):
        def fetch(url):
            if url == SOURCES['cns'][1]:
                return RSS
            raise OSError('unavailable')
        items, checks = collect(fetch, NOW, {'dive':'previous'})
        self.assertEqual(len(items), 1)
        self.assertEqual(checks, {'dive':'previous', 'cns':NOW.isoformat()})
        with self.assertRaises(ValueError):
            collect(lambda url: '', NOW, {})

    def test_html(self):
        html = '<a href="/xsyj/202612/07/123.shtml" title="中国公路物流运价周指数报告">'
        self.assertEqual(parse('cflp', html*2, NOW)[0]['date'], '2026-12-07')
        row = '<li class="news-list-li"><a href="/html/cnss/a.html"><p class="text-title">港口航运动态</p><span class="time pull-right">2026/12/07</span></a></li>'
        self.assertEqual(parse('cnss', row, NOW)[0]['topic'], '海运与港口')
