#!/usr/bin/env python3
"""Refresh the same-origin LearnDesk briefing from public official sources."""
import argparse
from datetime import datetime, timedelta
from industry_news import collect as collect_news, title_key
from html import unescape
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import sys
from urllib.parse import urljoin, urlsplit
from urllib.request import Request, urlopen
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parents[1]
NBS = 'https://www.stats.gov.cn/sj/zxfb/'
SHFE = 'https://www.shfe.com.cn/data/tradedata/future/dailydata/'
TZ = ZoneInfo('Asia/Shanghai')


def load(url):
    with urlopen(Request(url, headers={'User-Agent': 'LearnDesk/1.0 public briefing'}), timeout=18) as response:
        return response.read(3_000_000).decode('utf-8-sig')


def plain(text):
    return ' '.join(unescape(re.sub(r'<[^>]*>', ' ', text)).split())


class Tables(HTMLParser):
    def __init__(self, html):
        super().__init__()
        self.rows = []
        self.row = self.cell = None
        self.feed(html)

    def handle_starttag(self, tag, attrs):
        if tag == 'tr':
            self.row = []
        elif tag in ('td', 'th') and self.row is not None:
            self.cell = []

    def handle_data(self, data):
        if self.cell is not None:
            self.cell.append(data)

    def handle_endtag(self, tag):
        if tag in ('td', 'th') and self.cell is not None:
            self.row.append(''.join(self.cell).strip())
            self.cell = None
        elif tag == 'tr' and self.row is not None:
            self.rows.append(self.row)
            self.row = self.cell = None


def reports(index):
    for match in re.finditer(r'<a\b[^>]*href=["\']([^"\']+)["\'][^>]*>(.*?)</a>', index, re.S | re.I):
        title = plain(match[2])
        url = urljoin(NBS, match[1])
        stamp = re.search(r'/t?(\d{8})_\d+\.html$', url)
        if urlsplit(url).hostname == 'www.stats.gov.cn' and stamp:
            date = datetime.strptime(stamp[1], '%Y%m%d').date().isoformat()
            yield title, url, date


def find_report(index, phrase):
    return next(entry for entry in reports(index) if phrase in entry[0])


def materials(index, fetch):
    title, url, date = find_report(index, '流通领域重要生产资料市场价格变动情况')
    period = title.split('流通领域')[0]
    rows = Tables(fetch(url)).rows
    for item_id, name, label in [('copper', '电解铜', '国内 1# 电解铜'), ('steel', '热轧普通板卷', '热轧普通板卷')]:
        row = next(row for row in rows if row and name in row[0])
        if len(row) < 5 or row[1] != '吨':
            raise ValueError(f'Unexpected price row for {name}')
        price, delta, change = (float(cell.replace(',', '').replace('−', '-')) for cell in row[2:5])
        if not (0 < price < 1e7 and 0 < price-delta < 1e7 and abs(change) <= 100):
            raise ValueError(f'Unexpected price or change for {name}')
        yield {
            'id': item_id, 'category': 'materials', 'date': date, 'title': label,
            'metric': f'{price:,.1f} 元/吨', 'period': f'{period} · 流通市场监测价',
            'change': f'较上期 {change:+.1f}%', 'summary': f'监测规格为{row[0]}。采购比价时可核对规格、计价周期、加工费和运费。',
            'source': ['国家统计局 · 流通领域市场价格', url],
            'price': price, 'priorPrice': round(price - delta, 1)
        }


def pmi(index, fetch):
    title, url, date = find_report(index, '中国采购经理指数运行情况')
    body = plain(fetch(url))
    value = re.search(r'制造业采购经理指数[（(]\s*PMI\s*[）)]\s*为\s*(\d+(?:\.\d+)?)\s*%', body)
    if not value or not 0 <= float(value[1]) <= 100:
        raise ValueError('PMI value missing or invalid')
    return {'id': 'pmi', 'category': 'operations', 'date': date, 'title': '中国制造业 PMI',
            'metric': f'{value[1]}%', 'period': title.split('中国采购经理指数')[0] + ' · 制造业 PMI',
            'summary': '可结合新订单、购进价格及自家库存数据观察需求和成本变化。',
            'source': ['国家统计局 · 中国采购经理指数', url]}


def shfe_copper(fetch, today):
    for offset in range(8):
        date = today - timedelta(days=offset)
        if date.weekday() >= 5:
            continue
        try:
            url = f"{SHFE}kx{date:%Y%m%d}.dat"
            report = json.loads(fetch(url))
        except (OSError, ValueError):
            continue
        rows = [row for row in report.get('o_curinstrument', [])
                if row.get('PRODUCTID', '').strip() == 'cu_f' and
                re.fullmatch(r'\d{4}', str(row.get('DELIVERYMONTH', '')).strip())]
        if not rows:
            continue
        # Choose highest open interest. Unsettled trading days have blank prices.
        row = max(rows, key=lambda row: int(row.get('OPENINTEREST') or 0))
        if not row.get('SETTLEMENTPRICE'):
            continue
        settlement = float(row['SETTLEMENTPRICE'])
        previous = float(row.get('PRESETTLEMENTPRICE') or 0)
        if not (0 < settlement < 1e7 and 0 < previous < 1e7):
            continue
        contract = str(row['DELIVERYMONTH']).strip()
        return {
            'id': 'copper-futures', 'category': 'materials', 'date': date.isoformat(),
            'title': f'沪铜 CU{contract}', 'metric': f'{settlement:,.0f} 元/吨',
            'period': '上期所 · 日结算价 · 当日持仓量最高的铜合约',
            'change': f'较同合约前结算 {((settlement-previous)/previous*100):+.2f}%',
            'summary': '展示最近一个已发布结算价的交易日。盘中或结算尚未公布时沿用上一期。',
            'impact': '可用于跟踪交易所价格变化。核对供应商报价时，先确认合同指定的基准和点价方式；期货结算价和旬度流通市场监测价属于不同口径。',
            'source': ['上期所 · 当日铜合约行情',
                       f'https://www.shfe.com.cn/reports/tradedata/dailyandweeklydata/?query_date={date:%Y%m%d}&query_options=1&query_params=kx&query_product_code=cu_f']
        }
    raise ValueError('No published SHFE copper settlement price found')

def update(output, fetch=load):
    old = json.loads(output.read_text()) if output.exists() else {'items': [], 'checked': {}}
    by_id = {item['id']: item for item in old['items']}
    checked = dict(old.get('checked', {}))
    now = datetime.now(TZ).isoformat(timespec='seconds')
    try:
        index = fetch(NBS)
    except Exception as error:
        print(f'National Bureau of Statistics index: {error}', file=sys.stderr)
        index = ''
    news_checks = dict(old.get('newsChecks', {}))

    def news():
        incoming, checks = collect_news(fetch, datetime.fromisoformat(now), news_checks)
        news_checks.update(checks)
        return incoming

    updates = {
        'materials': lambda: list(materials(index, fetch)),
        'operations': lambda: [pmi(index, fetch)],
        'news': news,
        'futures': lambda: [shfe_copper(fetch, datetime.now(TZ).date())],
    }
    successes = 0
    for category, collect in updates.items():
        try:
            incoming = collect()
        except Exception as error:
            print(f'{category}: {error}', file=sys.stderr)
            continue
        for item in incoming:
            previous = by_id.get(item['id'])
            if previous is None or item['date'] >= previous['date']:
                by_id[item['id']] = item
        checked[category] = now
        successes += 1
    if not successes:
        return False
    ordered = sorted(by_id.values(), key=lambda item: item.get('publishedAt', item['date']), reverse=True)
    seen_titles, seen_urls, recent = set(), set(), []
    for item in ordered:
        if item['category'] == 'news':
            key, url = title_key(item['title']), item['source'][1].split('?')[0]
            age = (datetime.fromisoformat(now).date()-datetime.fromisoformat(item['date']).date()).days
            if age < 0 or age > 45 or key in seen_titles or url in seen_urls or len(seen_titles) >= 180:
                continue
            seen_titles.add(key)
            seen_urls.add(url)
        recent.append(item)
    result = {'schema': 1, 'checked': checked, 'newsChecks': news_checks, 'items': recent}
    temp = output.with_suffix('.tmp')
    temp.write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    temp.replace(output)
    return successes == len(updates)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--output', type=Path, default=ROOT / 'intelligence-feed.json')
    args = parser.parse_args()
    sys.exit(0 if update(args.output) else 1)
