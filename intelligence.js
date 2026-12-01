// Dated editorial snapshot. Official source pages publish subsequent updates.
window.learnDeskIntel = {
  updated: '2026-11-26',
  categories: {news:'行业热点', operations:'经营指标', materials:'材料行情'},
  sources: [
    ['联合国贸发会议 · 新闻', 'https://unctad.org/news'],
    ['国家统计局 · 最新发布', 'https://www.stats.gov.cn/sj/zxfb/'],
    ['上期所 · 沪铜行情', 'https://www.shfe.com.cn/reports/tradedata/dailyandweeklydata/?query_product_code=cu_f'],
    ['伦敦金属交易所 · 官方价格', 'https://www.lme.com/en/market-data/reports-and-data/lme-official-prices']
  ],
  items: [
    {"id": "copper-futures", "category": "materials", "date": "2026-11-26", "title": "沪铜 CU2701", "metric": "88,770 元/吨", "period": "上期所 · 日结算价 · 当日持仓量最高的铜合约", "change": "较同合约前结算 -1.10%", "summary": "展示最近一个已发布结算价的交易日。盘中或结算尚未公布时沿用上一期。", "impact": "可用于跟踪交易所价格变化。核对供应商报价时，先确认合同指定的基准和点价方式；期货结算价和旬度流通市场监测价属于不同口径。", "source": ["上期所 · 当日铜合约行情", "https://www.shfe.com.cn/reports/tradedata/dailyandweeklydata/?query_date=20261126&query_options=1&query_params=kx&query_product_code=cu_f"]},
    {id:'shipping', category:'news', date:'2026-11-26', title:'海运绕航怎样影响采购交期？',
      summary:'联合国贸发会议《2026 年海运述评》指出，主要航线受扰后，部分货物需绕行，航程和物流成本随之上升。',
      impact:'如果关键物料走受影响的航线，可以把运输时间和供应商生产时间分开核对，并记录每次预计到货日的变动。月报归因时，可用船期与签收记录区分运输延迟和供应商晚发。',
      source:['联合国贸发会议 · 2026 年海运述评','https://unctad.org/publication/review-maritime-transport-2026']},
    {id:'copper', category:'materials', date:'2026-11-23', title:'国内 1# 电解铜',
      metric:'107,780.7 元/吨', change:'较上旬 −1.8%', period:'2026 年 11 月中旬 · 流通市场监测价',
      summary:'国家统计局发布的 11 月中旬电解铜监测价，较上旬下降 1,998.6 元/吨。',
      impact:'采购铜件时，先核对合同采用的铜价基准、计价周期和单位，再把铜用量、加工费等因素拆开看。供应商报价的变化幅度取决于合同传导方式和材料占比。',
      source:['国家统计局 · 流通领域市场价格','https://www.stats.gov.cn/sj/zxfbhjd/202611/t20261123_1965935.html']},
    {id:'ppi', category:'operations', date:'2026-11-09', title:'有色金属材料及电线类购进价格',
      metric:'同比 +16.7%', period:'2026 年 10 月 · 工业生产者购进价格',
      summary:'10 月有色金属材料及电线类购进价格较上年同期上涨 16.7%。这个类别包含多种材料。',
      impact:'同比变化可用来解释预算压力；判断本月供应商报价时，还要查对应牌号和同期基准，把材料价差与用量变化分别核对。',
      source:['国家统计局 · 工业生产者价格','https://www.stats.gov.cn/sj/zxfb/202611/t20261109_1965794.html']},
    {id:'pmi', category:'operations', date:'2026-10-31', title:'制造业 PMI 与采购成本信号',
      metric:'49.3%', change:'较上月 −0.8 个百分点', period:'2026 年 10 月 · 中国制造业 PMI',
      summary:'10 月制造业 PMI 为 49.3%，主要原材料购进价格指数为 56.8%。整体景气度与投入品价格的变化可以不同步。',
      impact:'经营会上可以分别跟踪订单需求和采购成本。把 PMI 当作行业背景，再与自家订单、库存覆盖天数和供应商报价交叉核对。',
      source:['国家统计局 · 10 月 PMI 解读','https://www.stats.gov.cn/sj/zxfbhjd/202610/t20261031_1965719.html']},
    {"id": "steel", "category": "materials", "date": "2026-11-23", "title": "热轧普通板卷", "metric": "3,182.9 元/吨", "period": "2026年11月中旬 · 流通市场监测价", "change": "较上期 -0.8%", "summary": "监测规格为热轧普通板卷（4.75—11.5mm，Q235）。采购比价时可核对规格、计价周期、加工费和运费。", "source": ["国家统计局 · 流通领域市场价格", "https://www.stats.gov.cn/sj/zxfb/202611/t20261123_1965935.html"], "price": 3182.9, "priorPrice": 3207.3}
  ]
};
