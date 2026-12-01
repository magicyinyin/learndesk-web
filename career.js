'use strict';

window.careerCoach = (() => {
  const examples = {
    buyer: {goal:'独立处理关键物料延期，并向经理汇报保供方案', role:'采购'},
    english: {goal:'用英文跟海外供应商确认延期交货和下一步', role:'商务英语'}
  };
  const basics = {new:'刚入门', some:'做过类似任务', experienced:'能独立完成基础工作'};

  function build(profile) {
    const {track, level, goal} = profile;
    const buyer = track === 'buyer';
    const starter = level === 'new';
    const advanced = level === 'experienced';
    const steps = buyer ? [
      ...(starter ? [{title:'读懂库存和到货时间', explanation:'库存 60 件，每天用 20 件，可以撑 3 天。把库存天数与首次到货时间放在同一时间线上，才看得见断供缺口。'}] : []),
      {title:advanced?'做延期压力测试':'算出保供缺口', explanation:advanced?'把交付承诺和可验证的发运分开。若首批再晚一天，原料每天用 20 件，单是这一天就会多出 20 件风险。给备选供货设一个最迟启动时间。':'供应商第五天才能送到，而库存只够三天，缺口是两天 × 20 件，也就是 40 件。先看缺口，再比较保供成本。'},
      {title:'向经理提交一份保供简报', explanation:'一份可执行的简报要交代缺口、应急措施和验证时间。说明谁负责确认到货，以及第一方案失效后何时切换。'}
    ] : [
      ...(starter ? [{title:'拆解一封交付确认邮件', explanation:'先用 We have received… 陈述事实，再用 Could you confirm…? 提出明确请求。用 remaining 表达尚未交付的数量。'}] : []),
      {title:advanced?'把交期沟通写成可核实的承诺':'把回复时间写清楚', explanation:advanced?'区分 dispatch date（发货日）和 arrival date（到货日）。用 estimated arrival date 询问预计到货，并用书面回复时间约束下一步。':'Please reply by 3 p.m. on Friday. 比 Please reply soon. 更可执行。指定时区能减少跨国沟通中的误解。'},
      {title:'写一封英文补货跟进邮件', explanation:'邮件应让对方立即知道要确认哪张订单、还差多少、要确认哪个日期，以及最晚何时回复。'}
    ];
    const focus = buyer
      ? /汇报|月报|经理/.test(goal) ? {title:'把缺口写成经理能确认的结论', explanation:'先用一句话写结论，例如“预计有两天风险，建议先补 40 件”。下一句写假设，再写谁确认与何时升级。'} : null
      : /海外|时区|跨国/.test(goal) ? {title:'把跨时区约定写清楚', explanation:'把日期、时间和时区写在同一句。Friday at 3 p.m. Beijing time 能让收件人明确回复时点。'} : null;
    if (focus) steps.splice(steps.length-1,0,focus);
    return {goal, steps, title:buyer?'关键物料保供演练':'英文交货跟进演练'};
  }

  const result = (pass,label,feedback) => ({pass,label,feedback});

  function review(profile, submission) {
    const text = submission.deliverable.trim();
    if (profile.track === 'buyer') {
      const confirm = /确认|复核|核对/.test(text) && /今天|明天|\d+[日天点]|上午|下午/.test(text);
      return [
        result(Number(submission.quantity)===40,'缺口测算','以 60 ÷ 20 得到 3 天库存，再用 (5 − 3) × 20 得到 40 件。'),
        result(submission.action==='backup','保供决策','备选供应商第二天可送 40 件，可以在库存耗尽前补上缺口。'),
        result(confirm,'跟进时间','写明谁在何时确认到货，例如“采购今天 16 点前确认备选供应商第二天到货”。')
      ];
    }
    return [
      result(/\bLD[- ]?108\b/i.test(text) && /\b40\b/.test(text),'订单和缺口','写清 PO LD-108 和剩余的 40 件，让对方定位订单。'),
      result(/\b(arriv\w*|deliver\w*)\b/i.test(text) && /\b(confirm|share|provide|when)\b/i.test(text),'到货请求','可写 Could you confirm the arrival date for the remaining 40 units? 关注实际到货日。'),
      result(/\b(?:3\s*(?:p\.?m\.?)|15:00)\b/i.test(text) && /\bfriday\b/i.test(text) && /\b(?:china|beijing|utc\s*\+\s*8)\b/i.test(text),'回复期限','写明 Friday、3 p.m. 和时区，例如 Friday at 3 p.m. Beijing time。')
    ];
  }

  return {examples, basics, build, review};
})();
