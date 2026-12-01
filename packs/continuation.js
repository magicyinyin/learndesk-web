(() => {
  const [buyer,,english] = window.learnDeskPacks;
  const lesson = (id,title,skill,text,work,q,review) => ({id,title,skill,text,work,q,review,time:10});
  buyer.lessons.splice(6,0,
    lesson('coverage','做一张库存保供时间线','库存覆盖与缺口',[
      '把可用库存、每日消耗和预计到货放到同一条时间线上。库存覆盖天数＝可用库存 ÷ 日均消耗。被其他工单预留的库存先扣除，尚未承诺的到货先别算进去。',
      '虚构订单 LD-510 当前可用 60 件，每天用 20 件，常规订单五天后才能到货。库存只能撑三天，两天空档需要 40 件。若需求增加到每天 25 件，逐日累加五天需求再扣可用库存，缺口就是 65 件。'
    ],['库存 120 件，其中 30 件已被预留。每天用 30 件，四天后到货。写出库存覆盖和缺口。','可用 90 件，覆盖三天。四天需 120 件，因此缺口 30 件。'],
    ['可用库存 80 件，每天用 20 件，六天后到货。还差多少？',['20 件','40 件','120 件'],1,'六天要 120 件，扣 80 件，差 40 件。'],
    ['账面库存 100 件，已预留 20 件，日耗 20 件。还能撑几天？',['3 天','4 天','5 天'],1,'可用 80 件，覆盖四天。']),
    lesson('price','复核报价里的铜价基准','材料成本拆解',[
      '供应商通常会把材料和加工分开报价。复核调价前先问清合同用哪个价格基准、哪段均价、单位是什么、材料占比是多少。日结算和旬度流通价的名称与时间窗不同。',
      '虚构零件每件用铜 0.8 千克。如果合同基准每吨下调 2,000 元，且材料价差全额传导、加工费固定，每件材料成本减少 2,000 ÷ 1,000 × 0.8 = 1.60 元。把这项价差与单件总报价的变化分开列。'
    ],['每件用铜 0.6 千克，采购 2,000 件，合同基准涨 1,500 元/吨。假设完全传导，写出单件和批次增量。','单件增 0.90 元，2,000 件合计增 1,800 元。'],
    ['每件含铜 0.5 千克，基准下调 1,000 元/吨。单件铜材料差额为？',['减少 0.50 元','减少 5 元','减少 500 元'],0,'1,000 元/吨等于 1 元/千克，乘以 0.5。'],
    ['合同约定按上月均价，对方直接拿今天报价调价。先做什么？',['按新报价付','核对合同的价格基准和周期','把加工费调成同一幅度'],1,'先对齐合同基准和周期，再核对材料价差。'])
  );

  english.lessons.push(
    lesson('dispatch','分清发货日和到货日','交付日期术语',[
      'Dispatch 指货从供应商端发出，arrival 指货抵达约定地点。Shipping date 在口语里可能含糊，涉及排产时可以分别确认两个日期。',
      'Could you confirm the dispatch date and the estimated arrival date at our warehouse? 如果对方只答 We’ll ship on Tuesday，追问 When do you expect the shipment to arrive?'
    ],['供应商确认周二发出。写一句问预计何时到仓。','When do you expect the shipment to arrive at our warehouse?'],
    ['哪一句问预计到仓时间？',['When will it be dispatched?','When is it expected to arrive?','When will it be packed?'],1,'Arrive 是到达；dispatch 是发出。'],
    ['We can dispatch on Friday. 已确认哪件事？',['周五到','周五发','周五签收'],1,'Dispatch 指发货。']),
    lesson('deadline','把回复期限写清楚','跨时区沟通',[
      '用 Please reply by… 给出回复截止点，用 delivery by… 描述交货截止点。两者写在不同句子里可以避免把回复和到货混为一谈。',
      'Please reply by Friday, 3 p.m. Beijing time. 跨国协作可以加上具体日期或 UTC+8。尽量避免 ASAP，因为双方对紧急程度的理解可能不同。'
    ],['请对方周四上午 10 点（北京时间）前回复，但交货仍定在周五。写两句。','Please reply by 10 a.m. Thursday, Beijing time. Delivery is still due on Friday.'],
    ['哪句明确要求回复？',['Delivery is due Friday.','Please reply by Friday at 3 p.m. Beijing time.','We will ship Friday.'],1,'Please reply by 指的是回复期限。'],
    ['对方在海外，3 p.m. 还缺什么？',['货币','时区','发票'],1,'说明时区才能对齐截止时刻。']),
    lesson('impact','说明影响并提出拆单请求','业务影响与行动',[
      '先说可以核实的业务影响，再给出对方可执行的请求。用 We need… to keep production running 说明用途，便于对方判断优先级。',
      'We need 20 units by Thursday to keep production running. Could you ship those 20 units first and confirm the arrival date for the rest? 这里分别写了首批和余量的请求。'
    ],['剩余 40 件，其中 20 件需要在周四前到仓。写一段礼貌的拆单请求。','We need 20 of the remaining 40 units by Thursday. Could you prioritise those 20 units and confirm when the rest will arrive?'],
    ['哪句提出了可执行的请求？',['This is very urgent.','Could you prioritise 20 units for delivery by Thursday?','We are disappointed.'],1,'件数和期限都明确。'],
    ['the rest 在分批交付语境中指什么？',['其余部分','运费','发货日'],0,'the rest 指余量。']),
    lesson('clarify','追问模糊承诺','把承诺变成日期',[
      'We’ll ship soon 表达意愿，缺少可跟进的时间。回复可以先确认收到信息，再追问一个具体日期和一个后续证据。',
      'Thanks for the update. Could you confirm the dispatch date and share the tracking number once available? 如果还没排产，可以问对方何时能确认日期。'
    ],['对方只说 soon，写两句追问预计到货日期和运单号。','Thanks for the update. Could you confirm the estimated arrival date and share the tracking number once available?'],
    ['哪句最能澄清 soon？',['Could you confirm the dispatch date?','Could you send your catalogue?','Thanks, noted.'],0,'要求明确的发运日期。'],
    ['once available 指什么？',['一有就发','现在必须有','取消'],0,'适合要求提供尚未生成的运单号。']),
    lesson('recap','电话后发书面确认','复述与求证',[
      '用 Following our call, my understanding is… 复述双方谈到的安排。把批次数量和日期逐项对应，再请对方指出需要修改的地方。',
      'My understanding is that 20 units will ship on Wednesday and 20 on Friday. Could you confirm the expected arrival dates for both batches? 写下发货承诺后继续确认到货。'
    ],['电话承诺周二发 30 件、周四发 10 件。写一段复述并请对方确认。','Following our call, my understanding is that 30 units will ship on Tuesday and 10 on Thursday. Could you confirm the expected arrival dates?'],
    ['哪句适合作为电话纪要开头？',['Following our call, my understanding is…','No need to confirm.','Invoice attached.'],0,'开头交代信息来自双方通话。'],
    ['both batches 指什么？',['两批','其中一批','两个供应商'],0,'both 表示两者都包含。']),
    lesson('alternative','提出备选交付方案','条件表达',[
      '可以用 If… could you…? 把备选方案绑定到明确的触发条件。把要求拆成“最快何时到”和“额外费用是多少”，方便比较。',
      'If delivery by Friday is not possible, could you confirm the earliest arrival date with expedited shipping and the additional freight cost?'
    ],['周三到货不可行时，请对方报加急成本和最早到货日。','If delivery by Wednesday is not possible, could you share the earliest arrival date and the additional cost for expedited shipping?'],
    ['expedited shipping 表示什么？',['加急运输','取消订单','常规开票'],0,'expedited 表示加急处理。'],
    ['哪项可用来比较加急方案？',['到货时间与额外运费','品牌颜色','邮箱域名'],0,'比较能提前多少天和需要多付多少。']),
    lesson('concise','把跟进邮件压成三句话','清晰主题和结构',[
      '主题写订单号和目的，例如 PO LD-108 | Delivery update. 正文依次写事实、请求和期限。每句尽量只做一件事。',
      'We received 60 of 100 units on PO LD-108. Could you confirm the arrival date for the remaining 40 units? Please reply by Friday, 3 p.m. Beijing time.'
    ],['把 PO LD-209 的延期跟进写成主题加三句，剩余 30 件。','PO LD-209 | Delivery update。We are still waiting for 30 units. Could you confirm their arrival date? Please reply by Friday, 3 p.m. Beijing time.'],
    ['哪个主题最好定位？',['Hello','PO LD-108 | Delivery update','Urgent!!!'],1,'主题包含订单编号和目的。'],
    ['删除哪句话更利于读者找到行动？',['Could you confirm the arrival date?','Please reply by Friday.','I am just writing a quick message to touch base.'],2,'第三句没有补充事实、请求或期限。']),
    lesson('email-project','独立发出一封延期跟进邮件','完整交付跟进',[
      '综合实战。虚构订单 LD-510 订购 100 件，目前签收 60 件。供应商表示余量会尽快发出，生产希望提前知道到仓日，采购需要北京时间周五 15:00 前收到回复。',
      '写完邮件后检查四点：订单能否定位、未交数量是否正确、追问的是到货日期还是发货日期、回复期限是否含时区。'
    ],['写出主题和邮件正文。交付后展开参考稿进行自检。','Subject: PO LD-510 | Delivery update。We received 60 of the 100 units. Could you confirm the estimated arrival date for the remaining 40 units? Please reply by Friday at 3 p.m. Beijing time.'],
    ['供应商说 Friday dispatch。你还需要确认什么？',['预计到仓日','订单颜色','他的邮箱地址'],0,'周五发出并不说明何时到仓。'],
    ['Which sentence clearly sets a reply deadline?',['Let us know soon.','Please reply by 3 p.m. Friday, Beijing time.','We will dispatch on Friday.'],1,'明确动作、具体时间和时区。'])
  );
  for (const pack of [buyer,english]) {
    pack.version=2;
    pack.description += ' 共 10 节，建议每天完成一节。';
  }
})();
