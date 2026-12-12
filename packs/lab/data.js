window.LAB_DATA = [
  {
    "id": "buyer",
    "name": "采购决策",
    "goal": "独立处理供应商涨价，守住成本和交期",
    "subtitle": "拆解报价 · 争取条件 · 保供决策",
    "packID": "dev.learndesk.sample.buyer",
    "skills": [
      {
        "name": "成本拆解",
        "lessonID": "price-variance",
        "title": "从原料涨幅推到整件价格",
        "question": "外壳原价 80 元，铝材占原价的 30%。铝价涨了 10%，其余不变。按铝材实际增量调价，每件应加多少？",
        "options": ["8 元", "2.4 元", "3 元"],
        "answer": 1,
        "why": "每件的铝材原值为 80 × 30% = 24 元。只有这 24 元上涨了 10%，增加 2.4 元。",
        "teaching": "先核对报价和行情的基准期。把原价分为受影响和不受影响两部分，再将原料涨幅乘以它在原价中的占比。这个结果只解释已知的成本变化。",
        "example": "原价 50 元，塑料占 20%，塑料涨 15%。每件多花 10 × 15% = 1.50 元，整件相对原价上涨 3%。",
        "drill": "新报价中，钢材占旧单价的 25%，钢价上涨 12%。其余不变，整件涨幅是多少？",
        "choices": ["12%", "4.8%", "3%"],
        "correct": 2,
        "explanation": "25% × 12% = 3%。可以把原价想成 100 元，其中 25 元的钢材涨了 3 元。"
      },
      {
        "name": "条件谈判",
        "lessonID": "supplier-negotiation",
        "title": "把临时让步换成明确承诺",
        "question": "供应商说明了部分成本上涨，其他费用还没给凭证。下一批急需排产，怎样回复更合适？",
        "options": ["提出仅本批有效的有据调价，换书面交期，差额另核", "先把全部涨幅写进年度合同，下月再核价", "口头同意这批加价，交付时间等出货再确认"],
        "answer": 0,
        "why": "临时让步要有依据、适用范围和对价。书面交期确保双方知道用什么条件换到了什么承诺。",
        "teaching": "把谈判拆成三件事。确认已核实的变化，要求对方提供未解释费用的明细，再写清临时方案何时到期、需要对方承诺什么。",
        "example": "“本批 600 套可按已核实的运费补差。请今天 16 点前书面确认周三交齐，并分列其余费用。后续订单另议。”",
        "drill": "对方愿意保留产能，但要求你同意长期加价。经理只授权你谈本批，哪句能发？",
        "choices": ["“今天先默认后续都按新价格。”", "“本次只确认这一批，后续价格须在成本复核后另签。”", "“给我一个口头承诺就行。”"],
        "correct": 1,
        "explanation": "把本批与长期条款分开。再补上数量、交期和确认人，就能形成可追踪的谈判记录。"
      },
      {
        "name": "保供预案",
        "lessonID": "alternate-supplier",
        "title": "倒推启动备选供应的最晚时点",
        "question": "可用库存 900 件，每天用 150 件。合格备选从下单到可用需 5 天，需保留 1 天缓冲。最迟何时启动？",
        "options": ["等到第 5 天再下单", "两天后下单", "现在启动"],
        "answer": 2,
        "why": "库存覆盖 6 天。扣除 5 天到货周期和 1 天缓冲，等待窗口为 0 天。",
        "teaching": "库存覆盖天数等于可用库存除以每日用量。再减去备选交付周期和必要缓冲，就知道还能等多久。先确认资质、数量和到货时间，指定谁在什么条件下启动。",
        "example": "现货够 8 天，备选需 5 天，留 1 天缓冲。最迟 2 天后下单。可以今天先请备选锁产能，两天内未拿到主供承诺就切换。",
        "drill": "现货 1,200 件，日耗 100 件。备选需 8 天，要求 2 天缓冲。还可等几天？",
        "choices": ["2 天", "4 天", "12 天"],
        "correct": 0,
        "explanation": "库存可用 12 天，最长等待 12 − 8 − 2 = 2 天。把这个上限写进跟进计划。"
      }
    ],
    "jobTitle": "涨价函到了，产线还能等几天？",
    "role": "采购专员",
    "brief": "周一上午，铜端子供应商要求涨价 8%，中午前要答复。经理让你评估本批 2,000 件的加价依据，并给出不耽误生产的方案。所有金额均为模拟数据。",
    "resources": [
      {"title": "上批报价单", "body": "原价 100 元/件，含铜材 40 元，铜材占原价 40%。加工、包装等其余项目共 60 元。原价与新报价口径相同。"},
      {"title": "调价函与铜价记录", "body": "同一基准期，铜价上涨 5%。合同允许本批据实转嫁铜材增量，用量不变。供应商报 108 元/件，未列其他费用变化。"},
      {"title": "库存与备选产能", "body": "可用库存 1,400 件，日耗 200 件，无在途货。合格备选今天 14 点前接单可在 6 天后交齐，报价 104 元/件。经理要求留 1 天缓冲。"}
    ],
    "rounds": [
      {
        "speaker": "主供销售",
        "message": "铜价一直在涨，今天确认新价就能留住产能。您这边怎么考虑？",
        "options": [
          {"label": "先接受新价，月底统一对账", "reply": "我会按新价准备合同，排产表还要等内部确认。", "impact": "对方把你的表态当成接受涨价。交期仍未锁定，需向经理澄清授权范围。", "points": 0},
          {"label": "索要分项变动依据，同时确认本批交期", "reply": "铜材部分有记录，其他费用还需财务拆分。今天 11 点能给排产答复。", "impact": "拿到了回复时点，可以同时核价和保供。排产仍须书面确认。", "points": 10},
          {"label": "要求再降一点，先等对方回价", "reply": "我可以再申请折扣，最快中午答复。", "impact": "争取到了再报价的机会，但仍缺成本依据和交付承诺。", "points": 5}
        ]
      },
      {
        "speaker": "生产计划员",
        "message": "主供还没给书面确认。备选只把今天的排产位置保留到下午，怎么安排？",
        "options": [
          {"label": "先核实备选库存，下午再决定谁跟进", "reply": "我去看备选库存，但还没有人负责下单截止时间。", "impact": "可确认供货能力，仍有错过排产窗口的风险。", "points": 5},
          {"label": "请备选暂留产能，由采购在截止前按主供应答切换", "reply": "备选可以暂留到 14 点。请在 13 点前告诉我是否转单。", "impact": "预留了决策时间。按时启动备选可在库存用尽前留出 1 天缓冲。", "points": 10},
          {"label": "等明天早会再决定是否联系备选", "reply": "那我只能明天再问，对方无法保证还有位置。", "impact": "晚一天启动，即使到货周期不变也会耗尽缓冲。", "points": 0}
        ]
      }
    ],
    "decisions": [
      {"label": "接受主供全额涨价", "detail": "本批按 108 元采购，要求主供尽快排产。", "impact": "本批共 216,000 元，比原预算多 16,000 元。仍需核对额外费用并索取书面交期。", "points": 0},
      {"label": "本批直接切换至合格备选", "detail": "今天在截止前向备选下单，按 104 元采购。", "impact": "本批共 208,000 元，多支出 8,000 元。按备选承诺到货可留 1 天缓冲，需立刻确认产能。", "points": 5},
      {"label": "按已核实增量谈本批，设置转单期限", "detail": "只接受有凭证的临时补差，书面交期未落实就启用备选。", "impact": "主供接受时本批为 204,000 元。若未按时确认，切换备选为 208,000 元。两种执行条件都要写进审批意见。", "points": 10}
    ],
    "assignment": "给采购经理写一段决策建议。用数字说明有依据的涨幅，回应主供报价，交代库存能撑多久和保供措施，最后写清跟进人及截止时间。可根据刚才的结果修正决策。",
    "rubric": [
      {"title": "算清可支持的涨幅", "hint": "写出铜价涨幅、铜材占原价的比例，以及相乘后整件的涨幅。", "example": "铜价上涨 5%，铜材占原价 40%，整件有依据的涨幅为 5% × 40% = 2%。"},
      {"title": "追问报价差额", "hint": "对原涨价要求明确表态，并要求供应商拆分尚未解释的费用。", "example": "暂不接受 8% 涨幅，请主供补交每件另增 6 元的成本明细。"},
      {"title": "守住生产窗口", "hint": "用可用库存除以日耗量，写出覆盖天数，并指定一项备选动作。", "example": "库存够 7 天，今天先锁定合格备选产能，保留 1 天缓冲。"},
      {"title": "落实责任和时限", "hint": "写明谁在几点前追踪什么，逾期后执行哪一步。", "example": "由采购今天 13 点前核实主供书面交期，未确认则在 14 点前转单。"}
    ],
    "sample": "建议本批按 102 元/件与主供谈判。铜价上涨 5%，铜材占原价 40%，有依据的涨幅为 5% × 40% = 2%。暂不接受 8% 涨幅，请主供提供剩余每件 6 元的成本明细。库存仅够 7 天，先锁定合格备选产能。由采购今天 13 点前核实主供书面交期，若未落实，14 点前转单给备选，保留 1 天缓冲。"
  },
  {
    "id": "english",
    "name": "商务英语",
    "goal": "用英文向客户解释延期，协商新的交付安排",
    "subtitle": "回应客户 · 安排分批交付 · 写英文邮件",
    "packID": "dev.learndesk.sample.english",
    "skills": [
      {
        "name": "得体致歉",
        "lessonID": "office-apology",
        "title": "让客户听见你理解了影响",
        "question": "发错附件耽误了客户审核，责任已经确认。哪句开场最合适？",
        "options": ["We’re sorry if you felt inconvenienced.", "The team was very busy yesterday.", "I apologize for sending the wrong file and delaying your review."],
        "answer": 2,
        "why": "第三句直接承认错误和影响。用 if 猜测对方是否受到影响，会让已知事实听起来仍有争议。",
        "teaching": "先说清具体失误，再简短回应它对客户的影响。I apologize for 后面可以跟名词或动名词。说明原因时只写确认过的事实。",
        "example": "I’m sorry for missing our call. I know you set aside time for it. 两句就能说明你错过了什么，也能让对方感到被尊重。",
        "drill": "已确认漏发更新。选一句能直接承担责任的表达。",
        "choices": ["I’m sorry for missing yesterday’s update.", "Sorry if you expected an update.", "Someone should have told you."],
        "correct": 0,
        "explanation": "第一句点明了漏发的更新。第二句把重点转向对方的期待，第三句没有承担责任。"
      },
      {
        "name": "准确承诺",
        "lessonID": "office-cutoff",
        "title": "用一句话说明最迟何时交付",
        "question": "文件可以提前发出，但最迟周三下午四点要到。哪句最准确？",
        "options": ["I’ll send the file after 4 p.m. on Wednesday.", "I’ll send the file by 4 p.m. on Wednesday.", "I’ll send the file sometime on Wednesday."],
        "answer": 1,
        "why": "by 指最迟到某个时刻，允许提前。after 表示之后，sometime 没有明确时限。",
        "teaching": "两次交付就写两个清楚的时间点。每句都包含交付物和截止时间。跨时区沟通时，写明双方约定的城市时间。",
        "example": "I’ll share the outline by 10 a.m. today and the final slides by 2 p.m. tomorrow. All times are London time.",
        "drill": "合作方想知道最终版最晚何时收到。哪句明确承诺了周二中午前交付？",
        "choices": ["The final copy should be ready soon.", "We’ll work on it until noon on Tuesday.", "You’ll receive the final copy by noon on Tuesday."],
        "correct": 2,
        "explanation": "by noon on Tuesday 给出交付期限。work until noon 只说明工作持续到几点。"
      },
      {
        "name": "确认下一步",
        "lessonID": "confirm-and-close",
        "title": "让对方能直接确认安排",
        "question": "你提出了新交期，仍需客户同意。哪种结尾能得到明确答复？",
        "options": ["Could you confirm whether this schedule works for you?", "Thank you for your understanding.", "I’ll assume this is fine."],
        "answer": 0,
        "why": "第一句有明确的确认对象，对方可以直接接受或提出修改。礼貌感谢本身无法获得同意。",
        "teaching": "需要客户做决定时，直接问方案是否可行。若对方有会议等硬性限制，可以请对方说明最需要哪一部分，便于先交付。",
        "example": "Would this timing work for your team? If not, which section should we prioritize? 先问时间，再给出调整入口。",
        "drill": "客户尚未确认新的演示时间，哪句既礼貌又能让对方表态？",
        "choices": ["Thanks in advance.", "Could you let me know if Tuesday morning works for you?", "I’ve already moved it to Tuesday."],
        "correct": 1,
        "explanation": "第二句请对方判断具体时段。直接移动会议可能造成新的日程冲突。"
      }
    ],
    "jobTitle": "客户四点开会，报告还在复核",
    "role": "客户项目负责人",
    "brief": "现在是周四上午 11 点，按伦敦时间。原定今天上午交付的项目报告已经延期。客户下午要向管理层汇报，请协调团队并用英文回复客户。",
    "resources": [
      {"title": "客户来信", "body": "We’re meeting the directors at 4 p.m. today. We need the main findings before then. Can you tell us what to expect?"},
      {"title": "交付团队留言", "body": "核心发现已核实，今天下午 3 点前可以发一页摘要。附件数据还需复核，完整报告最迟周五中午 12 点交付。"},
      {"title": "项目沟通约定", "body": "所有时间均为伦敦时间。客户已收到之前的交付承诺，变更后需请对方确认。未经核实的数据不能对外发送。"}
    ],
    "rounds": [
      {
        "speaker": "Client",
        "message": "We were expecting the report this morning. What can we use for today’s meeting?",
        "options": [
          {"label": "I’m sorry for the delay. Which findings do you need most for the meeting?", "reply": "The top three findings would help us prepare for the directors.", "impact": "客户明确了会议最需要的内容。你可以据此安排一份简短的过渡材料。", "points": 10},
          {"label": "You’ll have the complete report before the meeting.", "reply": "Great. I’ll tell the directors to expect all the figures.", "impact": "客户开始依赖一项团队无法兑现的承诺。邮件里需要立即更正交付范围。", "points": 0},
          {"label": "I’m sorry for the delay. We’re checking the data.", "reply": "Thanks, but can you give me something for the meeting?", "impact": "你解释了进展，客户仍然无法安排下午的汇报。", "points": 5}
        ]
      },
      {
        "speaker": "Project analyst",
        "message": "The key findings are verified, but the appendix is still under review. What should I prepare first?",
        "options": [
          {"label": "Finish the whole report first and send it tomorrow.", "reply": "I can finish tomorrow, but the client won’t have anything for today.", "impact": "完整稿质量有保障，客户的会议需求仍未解决。", "points": 5},
          {"label": "Prepare the verified findings first and keep the appendix for final review.", "reply": "I can send a one-page summary this afternoon and finish the report tomorrow morning.", "impact": "客户能先拿到可用的信息，团队也有时间核对附件。", "points": 10},
          {"label": "Send all the figures now. We can correct them later.", "reply": "Some figures may change. I can’t release them without approval.", "impact": "分析师拒绝发送未核实数据，这条交付路径不可用。", "points": 0}
        ]
      }
    ],
    "decisions": [
      {"label": "先发已核实的摘要，再交完整稿", "detail": "按团队确认的两个时点交付，并请客户确认新安排。", "impact": "客户在会议前有 1 小时准备，完整数据也能按流程复核。仍需客户确认这份安排可用。", "points": 10},
      {"label": "承诺开会前发完整版", "detail": "争取一次交付，要求团队提前结束审核。", "impact": "复核无法在会前完成。需要马上向客户撤回过度承诺，避免第二次失约。", "points": 0},
      {"label": "等周五复核完毕后统一交付", "detail": "把所有内容留到周五中午一次发送。", "impact": "保留了审核时间，但客户今天开会将缺少关键发现。可补充一个会前交付方案。", "points": 5}
    ],
    "assignment": "用英文写一封简短的客户邮件。为报告延期致歉，分别写明摘要与完整报告的交付期限，并请客户确认安排。使用伦敦时间，可在邮件中修正刚才的承诺。",
    "rubric": [
      {"title": "为实际延期致歉", "hint": "在开头点出延期，避免把责任推给团队。", "example": "I’m sorry for the delay in sending the report."},
      {"title": "安排今天的过渡材料", "hint": "同一句写清摘要、今天和下午 3 点这个截止时间。", "example": "I’ll send a summary of the key findings by 3 pm today."},
      {"title": "落实完整报告的期限", "hint": "明确写出完整报告会在周五中午前交付。", "example": "You’ll receive the full report by noon on Friday."},
      {"title": "邀请客户确认", "hint": "用一个具体问题请对方确认新的安排是否可行。", "example": "Could you confirm whether this schedule works for you?"}
    ],
    "sample": "Hi Alex,\n\nI’m sorry for the delay in sending the report. I know you’re meeting the directors this afternoon.\n\nI’ll send a summary of the key findings by 3 pm today. You’ll receive the full report by noon on Friday. All times are London time.\n\nCould you confirm whether this schedule works for you?\n\nBest regards,\nSam"
  }
];
