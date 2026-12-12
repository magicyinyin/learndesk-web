'use strict';

const packs = window.learnDeskPacks;
const intel = window.learnDeskIntel;
let intelStatus = ['http:', 'https:'].includes(location.protocol)?'loading':'offline';
let intelChecked = {};
let intelRequestedAt = 0;
let newsChecks = {};
let newsLimit = 12;
const newsSources = {
  cflp:'中国物流与采购联合会', cnss:'海事服务网', cns:'中国新闻网',
  dive:'Supply Chain Dive', loadstar:'The Loadstar', unctad:'联合国贸发会议'
};
const newsPrompts = {
  '仓储与库存':'把报道中的仓储变化和你所在区域的实际情况对照。下次补货前，确认可用库位、入库排队时间和库存覆盖天数。',
  '贸易与合规':'先核对适用地区、商品编码和生效时间。再把在途订单与新订单分开，确认谁负责准备单证和承担新增费用。',
  '运输成本':'选一条本月实际发运的线路，向两家承运商询同一时间、车型和装载量的含税价。把基础运费和附加费分开比较。',
  '海运与港口':'核对在途订单是否经过报道涉及的港口或航线。向货代确认下一班船的截单时间、预计到港日和改港成本。',
  '物流与交付':'挑出最接近缺料日的订单，向承运商核实提货时间、转运节点和最晚到货承诺，确认是否需要备选线路。',
  '原材料':'找出使用该材料的物料清单，核对采购合同里的基准价、计价周期和单件用量，再估算报价变化。',
  '供应与采购':'列出涉及的供应商和在手订单。先核对产能、交期和付款条件，再决定是否需要第二家供应商。'
};
const newsTime = item => String(item.publishedAt || item.date);
const sortIntel = (a,b) => newsTime(b).localeCompare(newsTime(a));

async function refreshIntel() {
  if (!['http:', 'https:'].includes(location.protocol) || Date.now()-intelRequestedAt<60000) return;
  intelRequestedAt = Date.now();
  try {
    const response = await fetch('./intelligence-feed.json?day='+dayKey(), {cache:'no-cache',signal:AbortSignal.timeout(8000)});
    if (!response.ok) throw Error('Briefing unavailable');
    const feed = await response.json();
    if (feed.schema!==1 || !Array.isArray(feed.items)) throw Error('Invalid briefing');
    const items = new Map(intel.items.filter(item=>item.category!=='news' || item.id==='shipping' || data.watch.includes(item.id))
      .map(item=>[item.id,item.category==='news'?{...item,archived:true}:item]));
    for (const item of feed.items) {
      if (!item || typeof item.id!=='string' || !/^[a-z0-9-]+$/.test(item.id) ||
          !Object.hasOwn(intel.categories,item.category) ||
          typeof item.date!=='string' || !/^\d{4}-\d{2}-\d{2}$/.test(item.date) ||
          typeof item.title!=='string' || typeof item.summary!=='string' ||
          !Array.isArray(item.source) || typeof item.source[0]!=='string' ||
          typeof item.source[1]!=='string' || !item.source[1].startsWith('https://')) continue;
      const previous = items.get(item.id);
      if (!previous || item.date>=previous.date) items.set(item.id,{...previous,...item,archived:false,change:item.change||''});
    }
    intel.items = [...items.values()].sort(sortIntel);
    newsChecks = feed.newsChecks || {};
    intelChecked = feed.checked || {};
    intelStatus = 'online';
  } catch {
    intelStatus = 'unavailable';
  }
  const {page} = context();
  if (page==='intel' || page==='signal' || page==='mission') {
    const draft = [...document.querySelectorAll('#copper-lab input')].map(input=>[input.name,input.value]);
    render();
    for (const [name,value] of draft) {
      const input = document.getElementsByName(name)[0];
      if (input) input.value = value;
    }
    if (draft.length) updateCopperLab();
  }
}
const storageKey = 'learndesk.preview.v1';
const fresh = {active:'buyer', plans:{}, notes:{}, errors:{}, reports:{}, watch:[], savedNews:{}, mission:{}, careers:[], activeCareer:null, dailyWork:{}, micro:{}, activity:{}, checkpoints:{}};
let data = structuredClone(fresh);
let storageFailed = false;
try {
  const saved = localStorage.getItem(storageKey);
  if (saved) data = {...fresh, ...JSON.parse(saved)};
} catch { storageFailed = true; }

for (const item of Object.values(data.savedNews||{})) {
  if (data.watch.includes(item.id) && !intel.items.some(existing=>existing.id===item.id)) intel.items.push({...item,archived:true});
}
const main = document.querySelector('#main');
const day = 86400000;
const intervals = [1, 3, 7];
const paths = {
 home:'M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z',
 book:'M12 6c-3-3-7-3-10-2v15c4-1 7-1 10 2 3-3 6-3 10-2V4c-3-1-7-1-10 2v15',
 target:'M22 12a10 10 0 1 1-10-10 10 10 0 0 1 10 10z M18 12a6 6 0 1 1-6-6 6 6 0 0 1 6 6z M14 12a2 2 0 1 1-2-2 2 2 0 0 1 2 2z',
 person:'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0z M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2',
 arrow:'M5 12h14m-6-6 6 6-6 6', back:'M19 12H5m6-6-6 6 6 6',
 check:'m5 12 4 4L19 6', lock:'M5 11h14v10H5z M8 11V7a4 4 0 0 1 8 0v4',
 clock:'M22 12a10 10 0 1 1-10-10 10 10 0 0 1 10 10z M12 6v6l4 2',
 box:'M3 7l9-4 9 4v10l-9 4-9-4z M3 7l9 4 9-4m-9 4v10M7 5l10 4',
 chart:'M3 3v18h18M8 16v-4m5 4V6m5 10V9',
 chat:'M4 4h16v12H9l-5 4z M8 8h8m-8 4h5',
 repeat:'M3 12a9 9 0 0 1 15-7l3 3m0-5v5h-5m5 4A9 9 0 0 1 6 19l-3-3m0 5v-5h5',
 note:'M5 3h14v18H5z M8 8h8m-8 4h8m-8 4h5',
 spark:'m12 2 2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z'
};
const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const href = (route, label, cls='') => `<a class="${cls}" href="#${route}">${label}</a>`;
const keyOf = (p,l) => `${p.id}/${l.id}`;
const active = () => packs.find(p=>p.id===data.active) || packs[0];
const plan = p => data.plans[p.id] || {done:[], deferred:[], diagnosed:!p.diagnosis};
const status = (p,l) => plan(p).done.includes(l.id) ? 'done' : plan(p).deferred.includes(l.id) ? 'deferred' : '';
const next = p => p.lessons.find(l=>!status(p,l)) || p.lessons.find(l=>status(p,l)==='deferred');
const known = p => plan(p).done.length;
const entries = () => Object.entries(data.errors).flatMap(([key,e])=>{
  const [pid,lid] = key.split('/');
  const p = packs.find(x=>x.id===pid);
  const l = p?.lessons.find(x=>x.id===lid);
  return l ? [{...e,p,l,key}] : [];
}).sort((a,b)=>a.due-b.due);
const date = ms => new Date(ms).toLocaleDateString('zh-CN',{month:'numeric',day:'numeric'});
const dueLabel = e => e.due <= Date.now() ? '现在可复习' : `${date(e.due)}复习`;
function homeDueLabel({due}) {
  const now = new Date();
  if (due <= now.getTime()) return '现在可复习';
  const localDay = d => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  const days = (localDay(new Date(due)) - localDay(now)) / day;
  return ['今天稍后复习', '明天复习', '后天复习'][days] || `${days} 天后复习`;
}
const heading = (eyebrow,title,subtitle='') => `<header class="heading"><p class="eyebrow">${eyebrow}</p><h1>${title}</h1>${subtitle ? `<p>${subtitle}</p>` : ''}</header>`;
const back = (route,label) => href(route,`${icon('back')}${label}`,'back');
const pill = text => `<span class="pill">${text}</span>`;
const empty = (title,body,route,label) => `<div class="card empty"><div class="icon-tile">${icon('spark')}</div><h2>${title}</h2><p>${body}</p>${href(route,label,'button secondary')}</div>`;
const save = () => {
  try {localStorage.setItem(storageKey,JSON.stringify(data)); storageFailed = false;}
  catch {storageFailed = true;}
};
const mutatePlan = p => data.plans[p.id] ??= plan(p);
const courseRoute = (p,l) => `lesson/${keyOf(p,l)}`;
const reviewRoute = (p,l) => `review/${keyOf(p,l)}`;
const tabs = [['today','home','今天'],['library','book','知识库'],['practice','target','练习'],['me','person','我的']];
let feedback = null;
let selected = null;

const dailyGoal = 3;
const dayKey = () => new Date().toLocaleDateString('sv-SE');
const todayCount = () => (data.activity[dayKey()] || []).length;
const streakAwards=[
  {days:7, points:30, name:'七日晨星', symbol:'spark'},
  {days:30, points:100, name:'月度领航', symbol:'target'}
];

// Calendar days use the same local date keys as daily credit. UTC serial numbers
// keep adjacent dates one day apart even across a daylight-saving change.
function learningStreak(today=dayKey()) {
  const dates=Object.keys(data.activity).filter(key=>key<=today && data.activity[key].length).sort();
  const earned={};
  let previous, consecutive=0, longest=0;
  for (const key of dates) {
    const serial=Date.parse(key+'T00:00:00Z')/day;
    if (!Number.isInteger(serial)) continue;
    consecutive=serial===previous+1 ? consecutive+1 : 1;
    previous=serial;
    longest=Math.max(longest,consecutive);
    if (streakAwards.some(award=>award.days===consecutive)) earned[consecutive] ??= key;
  }
  const todaySerial=Date.parse(today+'T00:00:00Z')/day;
  const current=previous>=todaySerial-1 ? consecutive : 0;
  const points=streakAwards.reduce((sum,award)=>sum+(earned[award.days]?award.points:0),0);
  return {current,longest,earned,points,todaySerial};
}

function dailyRecap() {
  const pool=packs.flatMap(pack=>pack.lessons.filter(lesson=>status(pack,lesson)==='done')
    .map(lesson=>({pack,lesson})));
  return pool.length ? pool[Math.floor(Date.parse(dayKey())/day)%pool.length] : null;
}

const reviewedToday=()=>data.activity[dayKey()]?.includes('recap');
function recapPage(p,l) {
  if (reviewedToday()) return empty('今天已完成回顾','明天再来复习一个知识点。','today','回到今天');
  return `${back('today','今天')}${heading('每日回顾',l.title,'答对即可计入今天的学习。每天可获得一次回顾奖励。')}
    ${question(l.review,'recap',p,l)}`;
}

function recapLink() {
  const recap=dailyRecap();
  return recap && !reviewedToday()?href('recap/'+keyOf(recap.pack,recap.lesson),'每日回顾 · 答一题 '+icon('arrow'),'text-link'):'';
}

function streakPanel() {
  const {current,longest,earned,todaySerial}=learningStreak();
  const nextAward=streakAwards.find(award=>!earned[award.days]);
  const activeToday=todayCount()>0;
  const calendar=Array.from({length:7},(_,i)=>{
    const date=new Date((todaySerial-6+i)*day);
    const key=date.toISOString().slice(0,10);
    const learned=Boolean(data.activity[key]?.length);
    return `<span role="img" aria-label="${key} ${learned?'已学习':'未学习'}" class="${learned?'studied':''} ${i===6?'is-today':''}">
      <small>${i===6?'今天':date.getUTCDate()+'日'}</small><i>${learned?icon('check'):''}</i></span>`;
  }).join('');
  const headline=current?`连续学习 ${current} 天`:'开启连续学习';
  const tip=activeToday?'今天已完成学习。':current?'今天再完成 1 个单元就能续上。':'每天完成 1 个单元，记录一天。';
  const target=nextAward?`再坚持 ${nextAward.days-current} 天，获得「${nextAward.name}」和 ${nextAward.points} 星光。`:'两枚连续学习徽章已集齐。';
  const badges=streakAwards.map(award=>{
    const stamp=earned[award.days];
    return `<div class="streak-award ${stamp?'earned':''}"><div class="streak-seal">${icon(stamp?award.symbol:'lock')}<b>${award.days}</b></div>
      <strong>${award.name}</strong><span>连续 ${award.days} 天 · +${award.points} 星光</span>
      <small>${stamp?`${stamp} 获得`:`还差 ${award.days-current} 天`}</small></div>`;
  }).join('');
  return `<section class="card panel streak-panel">
    <div class="streak-top"><strong>${headline}</strong><small>最长 ${longest} 天</small></div>
    <div class="study-week">${calendar}</div><p>${tip}${target}</p>
    ${recapLink()}
    <div class="streak-badges">${badges}</div>
    <p>按设备当地日期计算。首次达到每个里程碑时自动发放奖励，断签后保留星光和徽章。</p>
  </section>`;
}

function credit(unit, announce=true) {
  const daily = data.activity[dayKey()] ??= [];
  if (daily.includes(unit)) return;
  const prior=totalPoints();
  daily.push(unit);
  const title=unit.startsWith('challenge/')?'挑战完成':unit.startsWith('checkpoint/')?'小测通关':unit.includes('/review/')?'复习完成':
    unit.endsWith('/2')?'新技能已点亮':'单元完成';
  if (announce) celebrate(title,prior);
}
const milestoneEnds = p => [3,6,9].filter(end=>end<p.lessons.length).concat(p.lessons.length);
const cleared = (p,end) => Boolean(data.checkpoints[p.id+'/'+end]);
const milestoneReady = (p,end) => p.lessons.slice(0,end).every(l=>status(p,l)==='done') &&
  milestoneEnds(p).filter(prior=>prior<end).every(prior=>cleared(p,prior));
const pendingMilestone = p => milestoneEnds(p).find(end=>!cleared(p,end) && milestoneReady(p,end));
const checkpointRoute = (p,end) => `checkpoint/${p.id}/${end}`;
const nextRoute = p => {
  const end=pendingMilestone(p);
  const lesson=next(p);
  return end ? checkpointRoute(p,end) : lesson ? courseRoute(p,lesson) : 'me';
};
const unitStep = (p,l) => data.micro[keyOf(p,l)] || 0;
const allowed = (p,l) => Boolean(status(p,l)) || (plan(p).diagnosed && next(p)===l && !pendingMilestone(p));

function celebrations() {
  const total=packs.reduce((sum,p)=>sum+known(p),0);
  const quizzes=Object.keys(data.checkpoints).length;
  const awards=[
    [Object.keys(data.activity).length>0,'迈出第一步'],
    [Object.values(data.activity).some(d=>d.length>=dailyGoal),'三单元达标'],
    [quizzes>0,'阶段通关'],
    [packs.some(p=>cleared(p,p.lessons.length)),'整条路径点亮']
  ];
  return `<section class="card panel"><div class="section-title"><h2>学习成就</h2><strong class="points-link">${icon('spark')} ${totalPoints()} 星光</strong></div>
  <p>完成学习单元或到期复习 +5，点亮技能 +10，小测通关 +20。</p><p>已点亮 ${total} 项技能 · 已通过 ${quizzes} 次阶段小测</p>
  <ul class="awards">${awards.map(([earned,name])=>`<li class="${earned?'earned':''}">${icon(earned?'spark':'lock')} ${name}<small>${earned?'已达成':'待解锁'}</small></li>`).join('')}</ul></section>`;
}

function checkpointPage(p,end) {
  const ends=milestoneEnds(p), index=ends.indexOf(end);
  const start=index===ends.length-1 ? 0 : (ends[index-1] || 0);
  const lessons=p.lessons.slice(start,end);
  // Sample across the course in the final checkpoint rather than repeating the last lesson.
  const questions=index===ends.length-1 && lessons.length>3
    ? [lessons[0],lessons[Math.floor(lessons.length/2)],lessons.at(-1)] : lessons;
  const result=feedback?.checkpoint===end && feedback?.pack===p.id ? feedback.results : null;
  const pass=cleared(p,end);
  if (!pass && !milestoneReady(p,end)) return empty('小测尚未开启','点亮这一段的技能后再来小测。',`pack/${p.id}`,'查看技能树');
  return `${back(`pack/${p.id}`,'技能树')}${heading(p.title,index===ends.length-1?'综合小测':`第 ${index+1} 阶段小测`,`${questions.length} 题 · 全部答对后解锁进度`)}
  ${pass ? `<section class="card panel"><h2>${icon('spark')} ${index===ends.length-1?'恭喜，整条技能路径已点亮':'阶段已通关'}</h2>
    ${href(nextRoute(p),next(p)?'继续下一单元':'查看学习成就','button')}
    ${href('tree/'+p.id,'查看技能树','button secondary')}</section>` : `<form id="checkpoint" class="stack" data-end="${end}">
    ${questions.map((l,i)=>`<fieldset class="card panel"><legend>${i+1}. ${l.review[0]}</legend>
      ${l.review[1].map((option,j)=>`<label class="radio"><input required type="radio" name="${l.id}" value="${j}" ${result?.[l.id]?.choice===j?'checked':''}>${option}</label>`).join('')}
      ${result?.[l.id] ? `<div class="feedback ${result[l.id].correct?'ok':'miss'}"><strong>${result[l.id].correct?'正确':'已记入错题'}</strong><p>${l.review[3]}</p></div>` : ''}</fieldset>`).join('')}
    <button class="button">${result?'再提交一次':'提交阶段小测'}</button></form>`}`;
}

function progress(p) {
  const count = known(p);
  return `<div class="meter" role="progressbar" aria-label="已验证节点" aria-valuemin="0" aria-valuemax="${p.lessons.length}" aria-valuenow="${count}"><span style="width:${count / p.lessons.length * 100}%"></span></div>`;
}

// Lab evidence has its own storage key. Import achievements only, never overwrite course answers.
function syncLabAwards() {
  let awards;
  try { awards=JSON.parse(localStorage.getItem('learndesk.worklab.v1'))?.awards } catch { return }
  let changed=false;
  for(const [token,date] of Object.entries(awards || {})){
    if(!/^(?:lab-pass\/(?:buyer|english)|lab-drill\/(?:buyer|english)\/skill[012])$/.test(token)
       || !/^\d{4}-\d{2}-\d{2}$/.test(date) || typeof date!=='string') continue;
    if(Object.values(data.activity).some(items=>items.includes(token)))continue;
    (data.activity[date] ??= []).push(token);
    changed=true;
  }
  if(changed)save();
}
window.addEventListener('pageshow',event=>{if(event.persisted){syncLabAwards();render()}});
syncLabAwards();

function today() {
  const p = active();
  const diagnosed = plan(p).diagnosed;
  const queue = entries().filter(e=>!e.mastered);
  const due = queue.filter(e=>e.due<=Date.now());
  const target = diagnosed ? nextRoute(p) : `diagnosis/${p.id}`;
  const count=todayCount();
  const {current}=learningStreak();
  const focus = diagnosed ? (pendingMilestone(p)?'开始阶段小测':next(p)?'继续下一单元':'查看学习成果') : '开始能力诊断';
  return `${heading('学习工作台','今天','每天前进一步，完成一个真实的工作目标。')}
  <a class="work-lab-link" href="packs/lab/"><img alt="" src="packs/lab/buyer.svg"><span><strong>职场模拟器</strong><small>采购决策 · 商务英语 · 3 题诊断</small></span>${icon('arrow')}</a>
  <section class="card panel daily-progress">
  <div class="daily-heading"><h2>今天完成 ${count} 个单元</h2>
    ${href('streak',(current?`连续学习 ${current} 天`:'查看徽章')+' '+icon('arrow'),'text-link')}</div>
  <p>${count>=dailyGoal?`今日达标奖励 +${dailyBonus} 星光`:`再完成 ${dailyGoal-count} 个，额外得 ${dailyBonus} 星光。`}</p>
  ${recapLink()}
  ${levelSummary()}</section>
  <section class="hero">
    <div class="hero-art" aria-hidden="true"><span></span><span></span><span></span><b>↗</b></div>
    <div class="hero-content"><div class="hero-label"><i></i> 当前能力目标</div><h2>${p.goal}</h2><p>${p.description}</p>
    <div class="hero-progress"><span>路径进度</span><strong>${known(p)} / ${p.lessons.length} 项技能</strong>${progress(p)}</div>
    ${href(target,`${focus} ${icon('arrow')}`,'button hero-button')}</div>
  </section>
  <div class="overview">
    <section><div class="section-title"><h2>技能树</h2>${href(`tree/${p.id}`,`查看全树 ${icon('arrow')}`,'text-link')}</div>${skillTree(p)}</section>
    <section><div class="section-title"><h2>复习计划</h2>${href('practice',`查看全部 ${icon('arrow')}`,'text-link')}</div>
    <div class="card review-card"><div class="icon-tile warm">${icon('repeat')}</div><h3>${due.length ? `${due.length} 项待复习` : queue.length ? '已安排下次复习' : '今天暂无待复习'}</h3>
    <p>${queue.length ? '从薄弱知识出发，用新案例验证掌握情况。' : '答错的题会自动记录，并在这里安排复习。'}</p>
    ${queue.slice(0,3).map(e=>href(reviewRoute(e.p,e.l),`<span><strong>${e.l.skill}</strong><small>${homeDueLabel(e)}</small></span>${icon('arrow')}`,'review-row')).join('')}</div>
  ${careerEntry()}
  ${href('mission', `<span class="icon-tile">${icon('target')}</span><span><strong>采购决策室</strong><small>供应商要求锁量，库存只够六天，你会怎么下单？</small></span>${icon('arrow')}`, 'card intel-entry mission-entry')}
  ${intel ? href('intel', `<span class="icon-tile">${icon('chart')}</span><span><strong>供应链情报</strong><small>海运热点 · 经营指标 · 铜价与材料</small></span>${icon('arrow')}`, 'card intel-entry') : ''}
    </section>
  </div>`;
}

const skillNames = {
  po:'读懂订单', receipts:'分批收货', otif:'准时足量', scope:'统计范围', group:'绩效汇总',
  cause:'异常归因', coverage:'库存保供', price:'材料成本', verify:'综合验证', project:'月报实战',
  confirm:'确认交期', delay:'沟通补货', dispatch:'发货与到货', deadline:'回复期限', impact:'拆单请求',
  clarify:'追问承诺', recap:'书面确认', alternative:'备选方案', concise:'精简邮件', 'email-project':'邮件实战',
  sumifs:'条件求和', pivot:'透视汇总'
};

function pointsFor(token) {
  if (token.startsWith('checkpoint/') || token.startsWith('lab-pass/')) return 20;
  if (token.startsWith('challenge/')) return 10;
  return token.endsWith('/2') && !token.includes('/review/') ? 10 : 5;
}

const levels=window.learnDeskLevels;
const dailyBonus=5;
function levelIndex(points) {
  return levels.filter(level=>level.points<=points).length-1;
}

function totalPoints() {
  return Object.values(data.activity).reduce((total,units)=>{
    const earned=units.reduce((sum,token)=>sum+pointsFor(token),0);
    return total+earned+(units.length>=dailyGoal?dailyBonus:0);
  },learningStreak().points);
}

function levelSummary() {
  const points=totalPoints();
  const rank=levelIndex(points);
  const current=levels[rank], upcoming=levels[rank+1];
  const percent=upcoming ? (points-current.points)/(upcoming.points-current.points)*100 : 100;
  const hint=upcoming ? `再得 ${upcoming.points-points} 星光，解锁「${upcoming.challenge.title}」` : '已达到最高等级，查看全部挑战和主题';
  return href('levels',`<div class="level-top"><span class="level-medal">${icon('spark')} Lv.${rank+1}</span>
    <strong>${current.name}</strong><span>${points} 星光 ${icon('arrow')}</span></div>
    <div class="meter"><span style="width:${percent}%"></span></div><small>${hint}</small>`,'level-summary');
}

const hasWon = id => Object.values(data.activity).some(units=>units.includes('challenge/'+id));
const challengeLevel = id => levels.find(level=>level.challenge?.id===id && level.challenge);
const themeName = () => levels.find(level=>level.theme===data.treeTheme && level.points<=totalPoints())?.theme || 'grove';

function growthPage() {
  const points=totalPoints();
  const current=levelIndex(points);
  const completed=levels.filter(level=>level.challenge && hasWon(level.challenge.id)).length;
  return `${back('today','今天')}${heading('我的成长','星光等级','各条学习路径共用星光。达到门槛自动解锁，使用奖励不会扣除星光。')}
  <div class="stack">
    <section class="card panel"><div class="section-title"><h2>Lv.${current+1} · ${levels[current].name}</h2>${pill(points+' 星光')}</div>
    <p>每天完成 3 个单元，额外获得 ${dailyBonus} 星光。首次通过每个奖励挑战可得 10 星光。</p>
    <p>已通过 ${completed} / ${levels.length-1} 个奖励挑战</p></section>
    ${levels.map(({points:threshold,name,theme,themeName:label,challenge},i)=>{
      const unlocked=points>=threshold;
      const selected=theme && themeName()===theme;
      return `<section class="card panel level-reward ${i===current?'at-level':''}">
      <div class="section-title"><h2>Lv.${i+1} · ${name}</h2>${pill(unlocked?'已解锁':threshold+' 星光解锁')}</div>
      ${challenge?`<p>实战 · ${challenge.title}</p>`:''}
      ${theme?`<p class="theme-option"><i class="swatch ${theme}"></i>技能树主题 · ${label}</p>`:''}
      ${unlocked?`<div class="actions">
        ${challenge?href('bonus/'+challenge.id,hasWon(challenge.id)?'已通过 · 再练一次':'开始挑战','button'):''}
        ${theme?`<button class="button secondary" data-action="theme" data-theme="${theme}" aria-pressed="${selected}">${selected?'正在使用':'换上主题'}</button>`:''}
        ${selected?href('tree/'+active().id,'看技能树','text-link'):''}</div>`:`<p>${icon('lock')} 还差 ${threshold-points} 星光</p>`}</section>`;
    }).join('')}
  </div>`;
}

function bonusPage(id) {
  const level=challengeLevel(id);
  if (!level || totalPoints()<level.points) return empty('挑战尚未解锁','继续完成学习单元，积累星光后再来。','levels','查看等级');
  const {challenge}=level;
  const answers=feedback?.challenge===id ? feedback.answers : null;
  const passed=answers && challenge.questions.every((q,i)=>answers[i]===q[2]);
  return `${back('levels','星光等级')}${heading('奖励挑战 · 虚构情境',challenge.title,challenge.brief)}
  <form id="bonus" class="stack" data-challenge="${id}">
  ${challenge.questions.map(([prompt,options,correct,explanation],i)=>`<fieldset class="card panel"><legend>${prompt}</legend>
    ${options.map((option,j)=>`<label class="radio"><input required type="radio" name="bonus${i}" value="${j}" ${answers?.[i]===j?'checked':''} ${passed?'disabled':''}>${option}</label>`).join('')}
    ${answers?`<div class="feedback ${answers[i]===correct?'ok':'miss'}"><strong>${answers[i]===correct?'正确':'再想一想'}</strong><p>${explanation}</p></div>`:''}</fieldset>`).join('')}
  ${passed?`<div class="card panel"><h2>挑战已通过</h2><p>${feedback.first?'已获得 10 星光，计入今日单元。':'本次为复练，首次通关星光已领取。'}</p>${href('levels','查看解锁奖励','button')}</div>`:
    `<button class="button">${answers?'重新提交':'提交挑战'}</button>`}
  </form>`;
}

// Draw each stage from its junction on the trunk, with a separate twig for each skill.
// The paths and the HTML buttons use the same positions at every screen width.
function skillTree(p) {
  const ends=milestoneEnds(p);
  const height=210+(ends.length-1)*146;
  const branches=[], buds=[], foliage=[];
  const position=(x,y)=>`left:${x/360*100}%;top:${y}px`;
  function limb(path,lit,width) {
    return `<path d="${path}" pathLength="1" stroke-width="${width}" class="twig${lit?' grown':''}"/>`;
  }
  function leaf(x,y,angle,size,lit) {
    return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${size})">
      <path d="M0 0 Q-4 -20 20 -24 Q24 -4 0 0" fill="${lit?'#78b879':'#c6d9c5'}"/>
      <path d="M0 0L14 -17" fill="none" stroke="#fff" stroke-width="1.4" opacity=".65"/></g>`;
  }
  ends.forEach((end,stage)=>{
    const start=ends[stage-1] || 0;
    const group=p.lessons.slice(start,end);
    const base=height-31-stage*146;
    const joint=base-146;
    const passed=cleared(p,end);
    const ready=milestoneReady(p,end);
    const alive=group.some(l=>status(p,l)==='done');
    const width=12-stage*2;
    const split=base-21;
    const bend=stage%2?12:-12;
    branches.push(limb(`M180 ${base} C${180+bend} ${base-45} ${180-bend} ${joint+43} 180 ${joint}`,false,width));
    if (alive) branches.push(limb(`M180 ${base} Q${180+bend} ${base-36} 180 ${ready?joint:base-80}`,true,width));
    const columns=group.length===1 ? [180] : group.length===2 ? [83,277] : [61,180,299];
    group.forEach((l,i)=>{
      const x=columns[i], side=Math.sign(x-180);
      const y=base-(side===0?83:56+side*(stage%2?-9:9));
      const state=status(p,l);
      const lit=state==='done';
      const unlocked=allowed(p,l);
      const n=start+i+1;
      const cls=state || (unlocked?'current':'locked');
      const units=lit?3:unitStep(p,l);
      if (side) {
        const curve=`M180 ${split} C${180+side*40} ${split-37} ${x-side*18} ${y+38} ${x} ${y}`;
        branches.push(limb(curve,lit,6));
        branches.push(leaf(x-side*45,y+15,side*42-40,.81,lit),leaf(x-side*32,y+17,side*-64+130,.6,lit));
      }
      const r=side?47:41;
      foliage.push(`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="40" fill="${lit?'#cbeac2':'#e2edde'}" opacity=".82"/>`);
      branches.push(leaf(x-12,y-14,-80,.75,lit),leaf(x+9,y-19,10,.72,lit));
      const label=skillNames[l.id] || l.title;
      const description=lit?'已点亮':state==='deferred'?'待补学':unlocked?`已完成 ${units}/3 单元`:'待解锁';
      const attrs=`style="${position(x,y)}" aria-label="${n}. ${l.title}，${description}" class="tree-bud ${cls}"`;
      const content=`<span class="bud-disc" style="--fill:${units*120}deg">${lit?icon('check'):unlocked?n:icon('lock')}</span><span class="bud-label">${label}</span>`;
      buds.push(unlocked ? `<a ${attrs} href="#${courseRoute(p,l)}">${content}</a>` :
        `<button ${attrs} data-action="tree-info" data-pack="${p.id}" data-skill="${l.id}">${content}</button>`);
    });
    const final=end===p.lessons.length;
    const name=final?'综合小测':`小测 ${stage+1}`;
    const attrs=`style="${position(180,joint)}" class="tree-gate ${passed?'passed':ready?'ready':''}" aria-label="${name}，${passed?'已通关':ready?'可以开始':'待解锁'}"`;
    const content=`${icon(passed?'check':final?'spark':'target')}${name}`;
    buds.push(passed || ready ? `<a ${attrs} href="#${checkpointRoute(p,end)}">${content}</a>` :
      `<button ${attrs} data-action="tree-info" data-pack="${p.id}" data-end="${end}">${content}</button>`);
  });
  const complete=cleared(p,p.lessons.length);
  const hint=complete?'整棵技能树已点亮':!plan(p).diagnosed?'先完成能力诊断，确定你的起点':pendingMilestone(p)?'已解锁小测，点击金色关卡开始':`下一项 · ${next(p)?.title || '综合小测'}`;
  return `<div class="tree-board card ${themeName()}">
    <div class="tree-summary"><strong>已点亮 ${known(p)} / ${p.lessons.length}</strong>${href('levels',icon('spark')+' Lv.'+(levelIndex(totalPoints())+1)+' · '+totalPoints()+' 星光','points-link')}</div>
    <div class="tree-canvas" style="height:${height}px" role="group" aria-label="${p.title}技能树，从树根向上学习">
      <svg class="tree-art" viewBox="0 0 360 ${height}" preserveAspectRatio="none" aria-hidden="true">
        ${foliage.join('')}
        <g transform="translate(180 ${height-31})">
         <ellipse cy="9" rx="69" ry="9" fill="#c8deba"/>
         <path d="M-50 9 Q-5 3 -6 -19 H6 Q6 3 50 9Z" fill="${known(p)?'#367454':'#99b7a1'}"/>
         ${leaf(-40,8,-70,.65,true)}${leaf(44,8,25,.6,true)}
        </g>
        ${branches.join('')}
      </svg>${buds.join('')}
    </div>
    <div class="tree-hint" role="status">${hint}</div>
    ${!plan(p).diagnosed?href('diagnosis/'+p.id,'开始能力诊断','button'):''}
  </div>`;
}

function celebrate(title,prior) {
  const total=totalPoints(), points=total-prior;
  const rank=levelIndex(total), promoted=rank>levelIndex(prior);
  const streak=learningStreak();
  const badge=streakAwards.find(award=>streak.earned[award.days]===dayKey() && points>=award.points);
  const large=points>=10 || promoted;
  document.querySelector('.reward-toast')?.remove();
  const toast=document.createElement('div');
  toast.className='reward-toast'+(large?' big-win':'')+(promoted || badge?' level-up':'');
  toast.setAttribute('role','status');
  const sparks=Array.from({length:large?14:6},(_,i)=>{
    const angle=i*2.4, radius=large?62+i%3*16:45;
    return `<i style="--x:${Math.cos(angle)*radius}px;--y:${Math.sin(angle)*radius}px"></i>`;
  }).join('');
  toast.innerHTML=`<div class="reward-star">${icon('spark')}${sparks}</div>
    <div><strong>${promoted?`升级到 Lv.${rank+1} · ${levels[rank].name}`:esc(title)}</strong>
    ${badge?`<small>连续 ${badge.days} 天 · 获得「${badge.name}」</small>`:''}
    <small>${todayCount()===dailyGoal?'含每日奖励 +5 · ':''}${promoted?'已解锁「'+levels[rank].challenge.title+'」':'累计 '+total+' 星光'}</small>
    ${badge?href('streak','查看徽章 →','reward-link'):promoted?href('levels','查看新奖励 →','reward-link'):''}</div>
    <b>+${points} 星光</b>`;
  document.body.append(toast);
  setTimeout(()=>toast.remove(),promoted || badge?4700:large?3000:2100);
}

function library() {
  return `${heading('课程与知识包','知识库','请选择一个能力目标，查看课程的学习顺序。')}
  <div class="pack-grid">${packs.map(p=>href(`pack/${p.id}`,`<div class="icon-tile">${icon(p.icon)}</div><p class="eyebrow">${p.category}</p><h2>${p.title}</h2><p>${p.description}</p><div class="pack-footer">${pill(`${p.lessons.length} 项技能`)}${p===active() ? pill('当前目标') : ''}${icon('arrow')}</div>`,'card pack-card')).join('')}</div>
  <section class="card ai"><div class="icon-tile">${icon('spark')}</div><div><h2>AI 学习助手</h2><p>接口已预留，当前为离线预览。</p></div>${href('ai','查看接口','button secondary')}</section>`;
}

function packPage(p) {
  const route = !plan(p).diagnosed ? `diagnosis/${p.id}` : nextRoute(p);
  return `${back('library','知识库')}${heading(p.category,p.title,p.description)}
  <div class="card panel"><div class="section-title"><h2>${p.goal}</h2>${pill(`知识包 v${p.version}`)}</div><p>${p.module} · 已点亮 ${known(p)}/${p.lessons.length} 项技能</p>${progress(p)}
  ${p===active() ? href(route,'进入学习','button') : `<button class="button" data-action="activate" data-pack="${p.id}">设为当前目标</button>`}</div>
  <div class="section-title"><h2>技能树</h2></div>${skillTree(p)}`;
}

function diagnosis(p) {
  if (!p.diagnosis) return packPage(p);
  return `${back(`pack/${p.id}`,'能力目标')}${heading('学习起点','能力诊断','回答两道基础题，确认从哪个节点开始。')}
  <form class="stack" id="diagnosis" data-pack="${p.id}">${p.diagnosis.map(([prompt,opts],i)=>`<fieldset class="card panel"><legend>${prompt}</legend>${opts.map((opt,j)=>`<label class="radio"><input required type="radio" name="d${i}" value="${j}">${opt}</label>`).join('')}</fieldset>`).join('')}
  <button class="button">生成学习计划 ${icon('arrow')}</button></form>`;
}

function lab(type) {
  const multi = type!=='po';
  return `<section class="card panel lab" data-lab="${type}"><div class="section-title"><h2>${type==='otif'?'OTIF 互动实验':type==='po'?'PO 订单实验':'分批收货实验'}</h2>${pill('虚构数据')}</div>
  <p>调整 LD-108 第 10 行的数量和日期，观察订单结果。</p>
  <div class="fields"><label>订购量（件）<input id="qty" type="number" min="1" step="1" value="100"></label><label>承诺交期<input id="deadline" type="date" value="2026-06-15"></label>
  <label>${multi?'第一批收货量':'收货量'}<input id="qty1" type="number" min="0" step="1" value="60"></label><label>${multi?'第一批收货日':'收货日'}<input id="date1" type="date" value="2026-06-14"></label>
  ${multi ? '<label>第二批收货量<input id="qty2" type="number" min="0" step="1" value="40"></label><label>第二批收货日<input id="date2" type="date" value="2026-06-16"></label>' : ''}</div>
  <div id="lab-result" class="lab-result" aria-live="polite"></div></section>`;
}

function updateLab() {
  const output = document.querySelector('#lab-result');
  if (!output) return;
  const field = id => document.getElementById(id);
  const inputs = [...document.querySelectorAll('.lab input')];
  if (inputs.some(el=>!el.value || !el.validity.valid)) {
    output.textContent = '请填写有效日期和整数数量。';
    return;
  }
  const ordered = Number(field('qty').value);
  const deadline = field('deadline').value;
  const receipts = [1,2].filter(i=>field(`qty${i}`)).map(i=>[Number(field(`qty${i}`).value),field(`date${i}`).value]);
  const total = receipts.reduce((sum,[qty])=>sum+qty,0);
  const onTime = receipts.reduce((sum,[qty,d])=>sum+(d<=deadline ? qty : 0),0);
  const pass = onTime>=ordered;
  output.innerHTML = `<span>累计收货<strong>${total} 件</strong></span><span>未交数量<strong>${Math.max(0,ordered-total)} 件</strong></span><span>交期内收货<strong>${onTime} 件</strong></span><span>本行 OTIF<strong class="${pass?'positive':'negative'}">${pass?'达标':'未达标'}</strong></span>`;
}

function pickQuestion(p,l,mode) {
  if (mode==='recap') return l.review;
  const error = data.errors[keyOf(p,l)];
  const variants = p.practice?.[l.id] || [];
  if (mode === 'review') {
    const bank = [l.review, ...variants];
    return bank[(error?.reviewCursor ?? error?.stage ?? 0) % bank.length];
  }
  if (!error?.lessonMisses || !variants.length) return l.q;
  return variants[(error.lessonMisses - 1) % variants.length];
}

function question(nextQuestion,mode,p,l) {
  const answered = feedback && feedback.key===keyOf(p,l) && feedback.mode===mode;
  const q = answered ? feedback.question : nextQuestion;
  return `<section id="question" class="card panel"><p class="eyebrow">${mode==='recap'?'每日回顾':mode==='review'?'换个案例':'随堂验证'}</p><h2>${q[0]}</h2>
  <div class="options">${q[1].map((o,i)=>`<button class="option ${answered && i===q[2] ? 'correct' : answered && selected===i ? 'incorrect' : ''}" data-action="answer" data-choice="${i}" ${answered?'disabled':''}><span>${String.fromCharCode(65+i)}</span>${o}</button>`).join('')}</div>
  ${answered ? `<div class="feedback ${feedback.correct?'ok':'miss'}" role="status"><strong>${feedback.correct?'回答正确':'这题答错了'}</strong>${q[4]?.[selected] ? `<p><strong>易错点</strong> ${q[4][selected]}</p>` : ''}<p>${q[3]}</p><p>${feedback.message}</p></div>${feedback.correct ? href(mode==='recap'?'today':mode==='review'?'practice':nextRoute(p),mode==='recap'?'回到今天':mode==='review'?'返回复习计划':pendingMilestone(p)?'挑战阶段小测':next(p)?'继续下一单元':'查看学习成就','button') + (mode==='lesson'?href('tree/'+p.id,'查看技能树','button secondary'):'') : `<div class="actions"><button class="button" data-action="retry">${mode!=='recap' && p.practice?.[l.id] ? '换题再试' : '再试一次'}</button>${mode==='lesson' && !l.project && !status(p,l) ? '<button class="button secondary" data-action="defer">先学下一节</button>' : ''}${href('today','查看首页','button secondary')}</div>`}` : ''}</section>`;
}

function lessonPage(p,l) {
  const index = p.lessons.indexOf(l);
  const report = data.reports[keyOf(p,l)];
  const step=unitStep(p,l);
  const sections=['学一个要点','看例子或做实验','答一题点亮技能'];
  const completed=status(p,l)==='done';
  return `${back(`pack/${p.id}`,'技能树')}${heading(`技能 ${index+1}/${p.lessons.length} · 单元 ${step+1}/3`,l.title,l.skill)}
  <ol class="unit-nav">${sections.map((title,i)=>`<li class="${i===step?'active':i<step?'done':''}">${i<step?icon('check'):i+1} <span>${title}</span></li>`).join('')}</ol>
  <div class="stack">
    ${step===0 ? `<article class="card panel prose"><h2>${sections[0]}</h2><p>${l.text[0]}</p></article>` : ''}
    ${step===1 ? `<article class="card panel prose"><h2>${sections[1]}</h2>${l.text.slice(1).map(t=>`<p>${t}</p>`).join('')}</article>
      ${l.lab ? lab(l.lab) : ''}
      ${l.work ? `<article class="card panel prose"><h2>先动手做一遍</h2><p>${l.work[0]}</p>
      <details><summary>查看参考答案</summary><p>${l.work[1]}</p></details></article>` : ''}` : ''}
    ${step<2 ? `<button class="button" data-action="unit-next">${completed?'继续复看':'完成单元，继续'} ${icon('arrow')}</button>` : ''}
    ${step>0 ? '<button class="button secondary" data-action="unit-back">回看上一单元</button>' : ''}
    ${step===2 ? `${l.project ? `<form id="report" class="card panel"><h2>提交月报</h2><div class="fields"><label>应评行数<input name="eligible" type="number" min="1" required value="${report?.eligible??''}"></label><label>达标行数<input name="passed" type="number" min="0" required value="${report?.passed??''}"></label></div><label>异常总结<textarea name="summary" required placeholder="写下异常订单、缺口、负责人和期限…">${esc(report?.summary)}</textarea></label><button class="button">核对并保存</button><div id="report-result" aria-live="polite">${report ? '<p class="positive">已保存 · OTIF 66.7%</p>' : ''}</div></form>` : ''}
    ${!l.project || report ? question(pickQuestion(p,l,'lesson'),'lesson',p,l) : '<p class="hint">提交月报后解锁最后一道验证题。</p>'}` : ''}
    <form id="note" class="card panel"><h2>课程笔记</h2><label for="note-text">记录这个节点的要点</label><textarea id="note-text" name="note" placeholder="比如：承诺当天的收货要计入。">${esc(data.notes[keyOf(p,l)])}</textarea><button class="button secondary">保存笔记</button><span id="note-result" role="status"></span></form>
  </div>`;
}

function practice() {
  const all = entries(), ongoing = all.filter(e=>!e.mastered);
  const weak = new Set(ongoing.map(e=>e.l.skill));
  return `${heading('巩固与验证','练习','答错的知识点会进入复习计划。答对后按 1、3、7 天安排下一次。')}
  <div class="stats"><div class="card"><strong>${ongoing.filter(e=>e.due<=Date.now()).length}</strong><span>现在可复习</span></div><div class="card"><strong>${weak.size}</strong><span>薄弱知识</span></div><div class="card"><strong>${all.length-ongoing.length}</strong><span>已完成复习</span></div></div>
  <div class="section-title"><h2>错题与复习计划</h2></div>
  ${all.length ? `<div class="card panel">${all.map(e=>href(reviewRoute(e.p,e.l),`<span><strong>${e.l.skill}</strong><small>${e.p.title} · 答错 ${e.misses} 次</small></span>${pill(e.mastered?'已掌握':dueLabel(e))}`,'review-row')).join('')}</div>` : empty('错题库还是空的','完成一道随堂题，答错时会自动记录。','today','回到学习路径')}`;
}

function reviewPage(p,l,e) {
  return `${back('practice','错题与复习')}${heading(p.title,l.skill,e.mastered?'已通过间隔复习':`${dueLabel(e)} · 已完成 ${e.stage||0}/4 次验证`)}
  <div class="stack"><article class="card panel"><h2>上次错在哪里</h2><p>${esc(e.prompt)}</p><p>你的选择：${esc(e.choice)}</p>${e.misconception ? `<p><strong>易错点</strong> ${esc(e.misconception)}</p>` : ''}<p>${esc(e.explanation)}</p><details><summary>打开相关讲解</summary>${l.text.map(t=>`<p>${t}</p>`).join('')}</details></article>
  ${!e.mastered ? `${e.due>Date.now()?'<p class="hint">可以提前练习。到期后答对才会推进复习计划。</p>':''}${question(pickQuestion(p,l,'review'),'review',p,l)}` : ''}</div>`;
}

const sourceLink = ([label,url]) => `<a class="text-link" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a>`;

function intelligence(filter='all') {
  const filters = {all:'全部',...intel.categories,saved:'已关注'};
  const checked=intelChecked[filter] || Object.values(intelChecked).filter(stamp=>typeof stamp==='string').sort().at(-1);
  const latestCheck=checked ? '最近检查 '+esc(checked.slice(0,16).replace('T',' '))+'（北京时间）。' : '';
  const news=intel.items.filter(item=>item.category==='news' && item.id!=='shipping' && !item.archived).sort(sortIntel);
  if (!news.length && ['offline','unavailable'].includes(intelStatus)) news.push(...intel.items.filter(item=>item.id==='shipping'));
  const indicators=intel.items.filter(item=>item.category!=='news');
  const articles=filter==='news'?news.slice(0,newsLimit):
    filter==='all'?[...news.slice(0,4),...indicators].sort(sortIntel):
    intel.items.filter(item=>filter==='saved'?data.watch.includes(item.id):item.category===filter);
  const shanghaiDay=new Date(Date.now()+8*3600000).toISOString().slice(0,10);
  const todayNews=news.filter(item=>item.date===shanghaiDay).length;
  const count=Object.keys(newsSources).filter(key=>newsChecks[key] && newsChecks[key]===intelChecked.news).length;
  const newsInfo=filter==='news' && news.length?`<div class="news-line"><strong>${todayNews?`今天发布 ${todayNews} 条`:`最新发布于 ${news[0].date}`}</strong>
    ${intelStatus==='online'?`<button class="text-link" data-action="news-sources">本次已查 ${count}/${Object.keys(newsSources).length} 个来源</button>`:''}</div>`:'';
  return `${back('today','今天')}${heading('采购与供应链','供应链情报','关注新闻、经营指标与材料价格，并练习把信息用到采购决策中。')}
  <p class="hint">${intelStatus==='online' ? latestCheck+'每天 18:15 定时检查，数据按来源发布节奏更新。' : intelStatus==='loading'?'正在读取最新简报…':intelStatus==='unavailable' ? '暂时无法读取更新，显示已载入的简报。' : `本地随附简报整理于 ${intel.updated}。上线后由服务器提供更新。`}</p>
  <nav class="intel-filters" aria-label="资讯筛选">${Object.entries(filters).map(([key,label])=>
    `<a href="#intel/${key}" ${key===filter?'aria-current="page"':''}>${label}</a>`).join('')}</nav>
  ${newsInfo}
  <div class="intel-grid">${articles.map(item=>item.category==='news'?href('signal/'+item.id,
    `<div class="section-title">${pill(esc(item.topic||'行业热点'))}<small>${item.date}${item.publishedAt?' · '+esc(item.publishedAt.slice(11,16)):''}</small></div>
    <h2>${esc(item.title)}</h2><div class="news-byline"><small>${esc(item.source[0])}</small>${icon('arrow')}</div>`,'card intel-card news-card'):href(`signal/${item.id}`,`<div class="section-title">${pill(intel.categories[item.category])}<small>${item.date}</small></div>
    <h2>${esc(item.title)}</h2>${item.metric ? `<div class="intel-metric">${esc(item.metric)}</div><small>${esc(item.period)}${item.change ? ' · '+esc(item.change) : ''}</small>` : ''}
    <p>${esc(item.summary)}</p><span class="text-link">查看采购解读 ${icon('arrow')}</span>`,'card intel-card')).join('')}</div>
  ${filter==='all' && news.length>4?href('intel/news','查看全部行业热点 '+icon('arrow'),'text-link more-news'):''}
  ${filter==='news' && news.length>newsLimit?'<button class="button secondary more-news" data-action="more-news">查看更多热点</button>':''}
  ${!articles.length && filter==='news' ? `<p class="hint">${intelStatus==='loading'?'正在加载行业热点…':'暂无符合条件的热点。'}</p>` : !articles.length ? empty('还没有关注条目','打开一条资讯并点「关注」，就能在这里找到。','intel','浏览资讯') : ''}
  <section class="card panel intel-sources"><h2>信息来源</h2>
  <details class="news-sources"><summary>行业热点 · 各来源最近成功检查时间</summary>
  ${Object.entries(newsSources).map(([key,label])=>`<div><span>${label}</span><small>${esc(newsChecks[key]?.slice(0,16).replace('T',' ') || '暂无记录')}</small></div>`).join('')}</details><div>${intel.sources.map(sourceLink).join('')}</div>
  ${intelStatus==='online' ? `<div>${Object.entries({...intel.categories,futures:'沪铜日结算'}).map(([key,label])=>`<small>${label} · 来源检查 ${esc(intelChecked[key]?.slice?.(0,16)?.replace('T',' ') || '待更新')}</small>`).join('')}</div>` : ''}</section>`;
}

function signal(item) {
  const saved=data.watch.includes(item.id);
  const news=item.category==='news';
  const prompt=news && Object.hasOwn(newsPrompts,item.topic)?newsPrompts[item.topic]:'';
  return `${news?back('intel/news','行业热点'):back('intel','供应链情报')}${heading(esc(item.topic||intel.categories[item.category]),esc(item.title),`发布于 ${esc(item.date)}${item.publishedAt?' · '+esc(item.publishedAt.slice(11,16))+' 北京时间':''}`)}
  <div class="stack"><article class="card panel prose">${item.metric ? `<div class="intel-metric">${esc(item.metric)}</div><small>${esc(item.period)}${item.change ? ' · '+esc(item.change) : ''}</small>` : ''}
  ${item.summary?`<p>${esc(item.summary)}</p>`:''}${sourceLink(news?[item.source[0]+' · 阅读原文',item.source[1]]:item.source)}
  <div><button class="button secondary" data-action="watch" data-signal="${item.id}" aria-pressed="${saved}">${saved?'已关注':'关注这条资讯'}</button></div></article>
  ${prompt?`<article class="card panel prose"><h2>采购跟进建议</h2><p>${esc(prompt)}</p></article>`:''}
  ${item.impact ? `<article class="card panel prose"><h2>对采购有什么影响？</h2><p>${esc(item.impact)}</p></article>` : ''}
  ${['copper','copper-futures'].includes(item.id) ? href('mission','把行情用到一次采购决策 '+icon('arrow'),'button secondary') : ''}
  ${item.id==='copper' ? copperLab() : ''}
  ${item.id==='shipping' ? href('pack/buyer', '学习如何记录和归因交付异常 '+icon('arrow'), 'button secondary') : ''}</div>`;
}

function copperLab() {
  return `<section class="card panel" id="copper-lab"><h2>试算铜价变化对采购成本的影响</h2>
  <p>用本期监测价与上期对比。假设这部分铜用量完全按参考价传导，加工费、损耗和其他费用固定。</p>
  <div class="fields"><label>单件用铜量（千克）<input name="copperKg" type="number" min="0" max="1000000" step="0.001" value="0.8"></label>
  <label>采购数量（件）<input name="copperCount" type="number" min="0" max="10000000" step="1" value="5000"></label></div>
  <div class="hint" id="copper-output" aria-live="polite"></div></section>`;
}

function updateCopperLab() {
  const lab = document.querySelector('#copper-lab');
  if (!lab) return;
  const [weight,count] = lab.querySelectorAll('input');
  const result = lab.querySelector('#copper-output');
  if ([weight,count].some(input=>!input.value || !input.validity.valid)) {
    result.textContent='请填写有效的用铜量与采购件数。';
    return;
  }
  const copper = intel.items.find(item=>item.id==='copper');
  const price = Number.isFinite(copper.price) ? copper.price : 107780.7;
  const prior = Number.isFinite(copper.priorPrice) ? copper.priorPrice : 109779.3;
  const delta = (price - prior) / 1000 * Number(weight.value) * Number(count.value);
  const amount = new Intl.NumberFormat('zh-CN',{minimumFractionDigits:2,maximumFractionDigits:2}).format(Math.abs(delta));
  result.textContent = `这批订单的铜材料成本估算${delta < 0 ? '减少' : '变化'} ${amount} 元。`;
}

const missionChoices = [
  {
    id:'bulk', title:'一次订满 10 吨，沿用固定报价',
    consequence:'第五天到货缓解了断供压力。两周用量为 14 吨，扣除原有库存后仅需补 8 吨，因此两周结束时还剩 2 吨。若铜价继续下跌，已锁价的货也不会随市场降价。',
    cost:960000, extra:2, gap:0, lead:'5 天',
    next:'提前两天确认排产和发运。下次询价时，要求把锁价和最低订量拆开谈。'
  },
  {
    id:'split', title:'先买 3 吨保供，5 吨等基准确认后再下单',
    consequence:'首批第四天到货。若安排剩余 5 吨在第九天库存用尽前抵厂，库存不会中断。模拟中第二批价格较当前固定报价低，每吨少 2,000 元，但第二批报价和交期需要重新确认。',
    cost:758000, extra:0, gap:0, lead:'4 天',
    next:'先确认首批运输和第二批产能，约定订价时点、到货期限和改走备选供应商的触发条件。'
  },
  {
    id:'wait', title:'暂缓下单，三天后等新报价',
    consequence:'新报价确实更低，但常规交付还要五天，最早在下单决策八天后到货。现有库存只能维持六天，期间有两天的断供缺口。',
    cost:752000, extra:0, gap:2, lead:'8 天',
    next:'等待行情之前先确认最低保供量，或确认供应商能把首次到货压缩到库存耗尽之前。'
  }
];

function decisionRoom() {
  const price = intel.items.find(item=>item.id==='copper-futures');
  const current = missionChoices.find(choice=>choice.id===data.mission?.choice);
  return `${back('today','今天')}${heading('采购实战','采购决策室','铜价变了，今天这笔订单怎么下？')}
  <div class="stack"><article class="card panel prose">
    <div class="section-title"><h2>供应商来电</h2>${pill('虚构情境')}</div>
    <p class="mission-quote">“线束订单这两周不能断。今天按 96,000 元/吨锁价，10 吨起订，第五天能到。你今天能确认吗？”</p>
    <p>有 6 吨库存，每天消耗 1 吨。未来两周还需采购 8 吨。备选供应商最快第四天到货，可先发 3 吨，报价 96,000 元/吨。</p>
    <p>市场背景：${esc(price.title)} 最近已结算交易日为 ${esc(price.date)}，日结算价 ${esc(price.metric)}。实际订单按此情境中的虚构报价计算。</p>
    ${href('signal/copper-futures','查看行情口径','text-link')}
  </article>
  <section class="card panel"><h2>你怎么回应？</h2><div class="options">${missionChoices.map((choice,index)=>
    `<button class="option" data-action="mission" data-choice="${choice.id}" aria-pressed="${current?.id===choice.id}"><span>${String.fromCharCode(65+index)}</span>${choice.title}</button>`).join('')}</div>
  ${current ? `<div class="feedback ok" id="mission-result" role="status"><h2>你的决定会带来什么？</h2>
  <div class="lab-result"><span>模拟采购支出<strong>${current.cost.toLocaleString('zh-CN')} 元</strong></span><span>首次到货<strong>${current.lead}</strong></span><span>断供缺口<strong>${current.gap} 天</strong></span><span>超出需求<strong>${current.extra} 吨</strong></span></div>
  <p>${current.consequence}</p><p><strong>接下来要确认</strong> ${current.next}</p>
  <details><summary>查看模拟报价假设</summary><p>三个方案都是教学情境。固定报价为 96,000 元/吨；分批方案模拟第二批 94,000 元/吨；全部等待方案模拟 94,000 元/吨。支出只含原料，不含运费、库存持有成本和断供损失。</p></details></div>` : ''}
  </section></div>`;
}

const coach = window.careerCoach;

function careerEntry() {
  const current = data.careers.find(item=>item.id===data.activeCareer);
  return `<section class="career-hero"><div><p class="eyebrow">个人学习路径</p><h2>你想独立完成什么工作？</h2>
  <p>${current ? esc(current.goal) : '写下职业目标，从符合你基础的讲解和实战开始。'}</p></div>
  ${href(current ? 'career/'+current.id : 'career', current ? '继续个人路线 '+icon('arrow') : '设定职业目标 '+icon('arrow'),'button hero-button')}</section>`;
}

function careerStart() {
  return `${back('today','今天')}${heading('个人学习路径','设定职业目标','描述一件你想独立完成的工作，再告诉我你现在的基础。')}
  <div class="stack"><div class="card panel"><h2>用一个目标开始</h2><div class="actions career-examples">
  <button class="button secondary" data-action="career-example" data-track="buyer">试试采购示例</button>
  <button class="button secondary" data-action="career-example" data-track="english">试试商务英语示例</button></div></div>
  <form id="career-form" class="card panel"><h2>你的目标和基础</h2>
  <label>我想独立完成<textarea name="goal" required maxlength="180" placeholder="例如：用英文跟海外供应商确认延期交货"></textarea></label>
  <div class="fields"><label>示范方向<select name="track" required><option value="">请选择</option><option value="buyer">采购</option><option value="english">商务英语</option></select></label>
  <label>目前基础<select name="level">${Object.entries(coach.basics).map(([key,label])=>`<option value="${key}">${label}</option>`).join('')}</select></label></div>
  <p>离线教练按示范方向、基础和部分目标关键词组合内容。自由目标解析和 AI 审阅需要接入模型服务。</p>
  <button class="button">生成我的学习路径 ${icon('arrow')}</button><p id="career-error" role="status"></p></form>
  ${data.careers.length ? `<section class="card panel"><h2>我的目标</h2>${data.careers.map(item=>href('career/'+item.id,`<span><strong>${esc(item.goal)}</strong><small>${coach.examples[item.track].role} · ${coach.basics[item.level]}</small></span>${icon('arrow')}`,'review-row')).join('')}</section>` : ''}</div>`;
}

function careerPath(profile) {
  const plan = coach.build(profile);
  const step = Math.min(profile.step,plan.steps.length-1);
  const current = plan.steps[step];
  const final = step===plan.steps.length-1;
  return `${back('career','更换或新建目标')}${heading(coach.examples[profile.track].role+' · '+coach.basics[profile.level],esc(profile.goal),'离线教练示范')}
  <div class="stack"><section class="card panel"><h2>你的学习路径</h2><ol class="career-steps">${plan.steps.map((item,index)=>
    `<li class="${index===step?'is-current':''}">${item.title}${index===step?' · 当前':index<step?' · 已完成':''}</li>`).join('')}</ol></section>
  <article class="card panel prose"><p class="eyebrow">第 ${step+1} 步</p><h2>${current.title}</h2><p>${current.explanation}</p>
  ${final ? '' : '<button class="button" data-action="career-next">继续下一步</button>'}</article>
  ${final ? careerTask(profile,plan.title) : ''}</div>`;
}

function careerTask(profile,title) {
  const buyer=profile.track==='buyer';
  const previous=profile.submission;
  const feedback=profile.feedback;
  return `<form class="card panel" id="career-task"><p class="eyebrow">实战 · 虚构数据</p><h2>${title}</h2>
  ${buyer ? `<p>现有库存 60 件，每天消耗 20 件。原供应商在五天后到货，备选供应商两天后可先送 40 件。</p>
  <div class="fields"><label>缺口（件）<input type="number" name="quantity" min="0" required value="${esc(previous?.quantity)}"></label>
  <label>应对方案<select name="action" required><option value="">请选择</option><option value="backup" ${previous?.action==='backup'?'selected':''}>先用备选供货</option><option value="wait" ${previous?.action==='wait'?'selected':''}>等待原供应商</option></select></label></div>` :
  '<p>海外供应商只交了 PO LD-108 的 60 件，剩余 40 件。请用英文询问预计到货日期，要求对方在北京时间周五下午 3 点前回复。</p>'}
  <label>${buyer?'给经理的保供简报':'发给供应商的英文邮件'}<textarea name="deliverable" required maxlength="1800">${esc(previous?.deliverable)}</textarea></label>
  <button class="button">提交并查看反馈</button>
  ${feedback ? `<div class="career-review" id="career-review" tabindex="-1"><h2>实战反馈 · ${feedback.filter(item=>item.pass).length}/${feedback.length} 项符合</h2>
  ${feedback.map(item=>`<div class="feedback ${item.pass?'ok':'miss'}"><strong>${item.pass?'已覆盖':'待补充'} · ${item.label}</strong><p>${item.feedback}</p></div>`).join('')}
  <p>本次依据示范标准核对内容。可以修改交付物后再次提交。</p></div>` : ''}</form>`;
}

function tenDays(track, dayIndex) {
  const active = data.careers.find(item=>item.id===data.activeCareer);
  const direction = ['buyer','english'].includes(track) ? track : active?.track || 'buyer';
  const tasks = window.learnDeskTenDays[direction];
  const completed = data.dailyWork[direction] || {};
  const base = 'ten-days/'+direction;
  dayIndex = dayIndex === undefined ? -1 : Number(dayIndex);
  const task = Number.isInteger(dayIndex) ? tasks[dayIndex] : undefined;
  return `${back(task?base:'today',task?'10 天任务包':'今天')}${heading('12 月 1–10 日',task?task[0]:'10 天任务包',
    task?`第 ${dayIndex+1} 天 · 12 月 ${dayIndex+1} 日`:`每天留下一份短交付 · 已完成 ${Object.keys(completed).length}/10 天`)}
  ${task ? `<form class="card panel" id="daily-task" data-track="${direction}" data-day="${dayIndex}"><p>${task[1]}</p>
  <label>我的交付<textarea name="deliverable" required maxlength="1800">${esc(completed[dayIndex])}</textarea></label>
  <button class="button">${completed[dayIndex]?'更新交付':'保存并完成'}</button></form>` :
  `<div class="actions career-examples">${href('ten-days/buyer','采购','button '+(direction==='buyer'?'':'secondary'))}${href('ten-days/english','商务英语','button '+(direction==='english'?'':'secondary'))}</div>
  <div class="card panel daily-list">${tasks.map(([title],index)=>href(base+'/'+index,
    `<span><strong>${title}</strong><small>12 月 ${index+1} 日</small></span>${pill(completed[index]?'已完成':'打开任务')}`,'review-row')).join('')}</div>`}`;
}

function me() {
  const notes = packs.flatMap(p=>p.lessons.filter(l=>data.notes[keyOf(p,l)]).map(l=>({p,l})));
  const reports = packs.flatMap(p=>p.lessons.filter(l=>data.reports[keyOf(p,l)]).map(l=>({p,l,r:data.reports[keyOf(p,l)]})));
  return `${heading('学习记录','我的','查看已通过的节点、课程笔记和实战成果。')}
  <div class="stack">${levelSummary()}${streakPanel()}${celebrations()}<section class="card panel"><h2>课程进度</h2>${packs.map(p=>href(`pack/${p.id}`,`<span><strong>${p.title}</strong><small>${p.goal}</small></span>${pill(`${known(p)} / ${p.lessons.length}`)}`,'review-row')).join('')}</section>
  <section class="card panel"><h2>课程笔记</h2>${notes.length ? notes.map(({p,l})=>href(courseRoute(p,l),`<span><strong>${l.title}</strong><small class="note-preview">${esc(data.notes[keyOf(p,l)])}</small></span>${icon('arrow')}`,'review-row')).join('') : '<p>在任意学习节点保存笔记，随后可在这里查看。</p>'}</section>
  <section class="card panel"><h2>实战成果</h2>${reports.length ? reports.map(({p,l,r})=>href(courseRoute(p,l),`<span><strong>${p.title}</strong><small>OTIF ${(r.passed/r.eligible*100).toFixed(1)}% · ${status(p,l)==='done'?'已通过验证':'待完成验证'}</small><small class="note-preview">${esc(r.summary)}</small></span>${icon('arrow')}`,'review-row')).join('') : '<p>完成月报实战后，可在这里查阅已保存的成果。</p>'}</section></div>`;
}

// Replace this adapter when a backend is configured. The offline UI sends no data.
window.learnDeskAI = {
  async generateLessonDraft() { return {status:'offline', message:'AI 服务尚未连接。'}; }
};

function context() {
  const [page='today',pid,lid] = (location.hash.slice(1)||'today').split('/');
  const p = packs.find(x=>x.id===pid);
  return {page,p,l:p?.lessons.find(x=>x.id===lid)};
}

function render(resetScroll=false) {
  const {page,p,l} = context();
  const currentTab = ({recap:'today',streak:'me',levels:'me',bonus:'me',tree:'today',checkpoint:'today','ten-days':'today',career:'today',mission:'today',intel:'today',signal:'today',pack:'library',ai:'library',review:'practice',lesson:'today',diagnosis:'today'})[page] || page;
  document.querySelector('#nav').innerHTML = tabs.map(([id,symbol,label])=>`<a href="#${id}" ${currentTab===id?'aria-current="page"':''}>${icon(symbol)}<span>${label}</span></a>`).join('');
  const [,slug] = location.hash.slice(1).split('/');
  const career = page==='career' ? data.careers.find(item=>item.id===slug) : undefined;
  const item = page==='signal' ? intel?.items.find(entry=>entry.id===slug) : undefined;
  let content;
  if (page==='ten-days') content=tenDays(slug,location.hash.split('/')[2]);
  else if (page==='career') content=career ? careerPath(career) : careerStart();
  else if (page==='intel' && intel) content=intelligence(['all','saved',...Object.keys(intel.categories)].includes(slug)?slug:'all');
  else if (item) content=signal(item);
  else if (page==='mission') content=decisionRoom();
  else if (page==='library') content=library();
  else if (page==='practice') content=practice();
  else if (page==='me') content=me();
  else if (page==='streak') content=back('today','今天')+heading('学习成就','连续学习')+streakPanel()+levelSummary();
  else if (page==='levels') content=growthPage();
  else if (page==='bonus') content=bonusPage(slug);
  else if (page==='tree' && p) content=`<div class="tree-title">${back('today','今天')}<h1>${p.title} · 技能树</h1></div>${skillTree(p)}`;
  else if (page==='pack' && p) content=packPage(p);
  else if (page==='diagnosis' && p) content=diagnosis(p);
  else if (page==='checkpoint' && p && milestoneEnds(p).includes(Number(location.hash.split('/')[2]))) content=checkpointPage(p,Number(location.hash.split('/')[2]));
  else if (page==='lesson' && l && allowed(p,l)) content=lessonPage(p,l);
  else if (page==='recap' && l && dailyRecap()?.lesson===l) content=recapPage(p,l);
  else if (page==='review' && l && data.errors[keyOf(p,l)]) content=reviewPage(p,l,data.errors[keyOf(p,l)]);
  else if (page==='ai') content=`${back('library','知识库')}${heading('离线预览','AI 学习助手','未来可通过接口获取个人课程草稿。')}<div class="card panel"><button class="button secondary" data-action="ai">检查连接状态</button><p id="ai-status" role="status"></p></div>`;
  else if (page==='today') content=today();
  else content=empty('这个页面暂不可用','请从当前学习路径进入。','today','回到今天');
  main.innerHTML = (storageFailed ? '<p class="hint" role="alert">浏览器当前无法保存记录，刷新后可能丢失。</p>' : '') + content;
  updateLab();
  updateCopperLab();
  if(resetScroll) window.scrollTo(0,0);
}

function recordAnswer(p,l,mode,choice) {
  const key=keyOf(p,l);
  const q=pickQuestion(p,l,mode);
  const correct=choice===q[2];
  const previous=data.errors[key];
  let message='';
  if(!correct) {
    data.errors[key]={
      misses:(previous?.misses||0)+1,
      lessonMisses:(previous?.lessonMisses||0)+(mode==='lesson'?1:0),
      reviewCursor:(previous?.reviewCursor ?? previous?.stage ?? 0)+(mode==='review'?1:0),
      stage:0,due:Date.now(),mastered:false,prompt:q[0],choice:q[1][choice],
      explanation:q[3], misconception:q[4]?.[choice]
    };
    message='已加入错题库，并同步到今天的复习计划。';
  } else if (mode==='lesson') {
    const progress=mutatePlan(p);
    if (!progress.done.includes(l.id)) {
      progress.done.push(l.id);
      credit(key+'/2');
    }
    progress.deferred=progress.deferred.filter(id=>id!==l.id);
    message=`「${l.title}」已点亮。今天已完成 ${todayCount()} 个单元。`;
  } else if (mode==='recap') {
    credit('recap');
    message='每日回顾已完成，今天的学习已记下。';
  } else if(previous.due>Date.now()) {
    message=`本次为提前练习，下次复习仍安排在 ${date(previous.due)}。`;
  } else {
    const stage=previous.stage||0;
    credit(key+'/review/'+stage);
    previous.reviewCursor=(previous.reviewCursor ?? stage)+1;
    previous.stage=stage+1;
    previous.mastered=stage>=intervals.length;
    previous.due=previous.mastered ? Date.now() : Date.now()+intervals[stage]*day;
    message=previous.mastered ? '已通过全部间隔复习。' : `下次复习安排在 ${date(previous.due)}。`;
  }
  selected=choice;
  feedback={key,mode,correct,message,question:q};
  save();
  // Refresh the question only, so changed inputs and draft notes stay intact.
  document.querySelector('#question').outerHTML=question(q,mode,p,l);
  document.querySelector('.feedback')?.scrollIntoView({block:'nearest'});
}

main.addEventListener('click',async event=>{
  const button=event.target.closest('[data-action]');
  if(!button) return;
  const {page,p,l}=context();
  switch(button.dataset.action) {
    case 'theme': {
      const theme=levels.find(level=>level.theme===button.dataset.theme);
      if (!theme || totalPoints()<theme.points) return;
      data.treeTheme=theme.theme;
      save();
      render();
      break;
    }
    case 'tree-info': {
      const pack=packs.find(item=>item.id===button.dataset.pack);
      const lesson=pack.lessons.find(item=>item.id===button.dataset.skill);
      const label=lesson?.title || (Number(button.dataset.end)===pack.lessons.length?'综合小测':'阶段小测');
      const requirement=!plan(pack).diagnosed?'请先完成能力诊断':pendingMilestone(pack)?'请先通过已解锁的小测':
        '请先完成「'+next(pack).title+'」';
      const board=button.closest('.tree-board');
      board.querySelector('.tree-tip')?.remove();
      const tip=document.createElement('div');
      tip.className='tree-tip';
      tip.setAttribute('role','status');
      tip.textContent=label+' · '+requirement;
      const canvas=board.querySelector('.tree-canvas');
      tip.style.top=(button.offsetTop>90 ? button.offsetTop-76 : button.offsetTop+25)+'px';
      canvas.append(tip);
      setTimeout(()=>tip.remove(),3000);
      break;
    }
    case 'unit-next':
    case 'unit-back': {
      const key=keyOf(p,l);
      const step=unitStep(p,l);
      if (button.dataset.action==='unit-next' && step<2) {
        // A reread may move through the lesson, but never earns the unit again.
        data.microEarned ??= {};
        if (!status(p,l) || status(p,l)==='deferred') {
          const token=key+'/'+step;
          if (!data.microEarned[token]) {
            credit(token);
            data.microEarned[token]=true;
          }
        }
        data.micro[key]=step+1;
      } else if (button.dataset.action==='unit-back' && step>0) data.micro[key]=step-1;
      feedback=null;
      save();
      render(true);
      break;
    }
    case 'career-example': {
      const form=document.querySelector('#career-form');
      const track=button.dataset.track;
      form.elements.goal.value=coach.examples[track].goal;
      form.elements.track.value=track;
      form.elements.goal.focus();
      break;
    }
    case 'career-next': {
      const profile=data.careers.find(item=>item.id===location.hash.split('/')[1]);
      profile.step+=1;
      data.activeCareer=profile.id;
      save();
      render();
      break;
    }
    case 'mission':
      data.mission={choice:button.dataset.choice};
      save();
      render();
      document.querySelector('#mission-result')?.scrollIntoView({block:'nearest'});
      break;
    case 'news-sources': {
      const list=main.querySelector('.news-sources');
      list.open=true;
      list.scrollIntoView({block:'center'});
      break;
    }
    case 'more-news':
      newsLimit+=12;
      render();
      break;
    case 'watch': {
      const id=button.dataset.signal;
      const saved=data.watch.includes(id);
      const story=intel.items.find(item=>item.id===id && item.category==='news');
      if (saved) delete data.savedNews[id];
      else if (story) data.savedNews[id]=story;
      data.watch=saved ? data.watch.filter(item=>item!==id) : [...data.watch,id];
      save();
      button.setAttribute('aria-pressed',String(!saved));
      button.textContent=storageFailed?'保存失败':saved?'关注这条资讯':'已关注';
      break;
    }
    case 'activate':
      data.active=button.dataset.pack;
      save();
      location.hash='today';
      break;
    case 'answer':
      if (p && l) recordAnswer(p,l,page,Number(button.dataset.choice));
      break;
    case 'retry':
      feedback=null;
      document.querySelector('#question').outerHTML=question(pickQuestion(p,l,page),page,p,l);
      document.querySelector('.option')?.focus();
      break;
    case 'defer': {
      const progress=mutatePlan(p);
      if(!progress.deferred.includes(l.id)) progress.deferred.push(l.id);
      save();
      location.hash='today';
      break;
    }
    case 'ai': {
      const output=document.querySelector('#ai-status');
      const result=await window.learnDeskAI.generateLessonDraft();
      output.textContent=result.message;
      break;
    }
  }
});

main.addEventListener('input',event=>{if(event.target.closest('.lab')) updateLab();if(event.target.closest('#copper-lab')) updateCopperLab();});
main.addEventListener('submit',event=>{
  event.preventDefault();
  const form=event.target, values=new FormData(form);
  const {p,l}=context();
  if (form.id==='bonus') {
    const id=form.dataset.challenge;
    const level=challengeLevel(id);
    if (!level || totalPoints()<level.points) return;
    const questions=level.challenge.questions;
    const answers=questions.map((_,i)=>Number(values.get('bonus'+i)??-1));
    const passed=questions.every((question,i)=>answers[i]===question[2]);
    const first=passed && !hasWon(id);
    if (first) {
      credit('challenge/'+id);
      save();
    }
    feedback={challenge:id,answers,first};
    render();
    document.querySelector('#bonus .feedback')?.scrollIntoView({block:'nearest'});
  } else if (form.id==='checkpoint') {
    const end=Number(form.dataset.end);
    const results={};
    for (const [id,answer] of values) {
      const lesson=p.lessons.find(item=>item.id===id);
      const q=lesson.review;
      const choice=Number(answer);
      const correct=choice===q[2];
      results[id]={choice,correct};
      if (!correct) {
        const key=keyOf(p,lesson);
        const previous=data.errors[key];
        data.errors[key]={...previous,misses:(previous?.misses||0)+1,stage:0,due:Date.now(),mastered:false,
          prompt:q[0],choice:q[1][choice],explanation:q[3],reviewCursor:1};
      }
    }
    if (Object.values(results).every(item=>item.correct)) {
      const id=p.id+'/'+end;
      data.checkpoints[id]=true;
      credit('checkpoint/'+id);
    }
    feedback={checkpoint:end,pack:p.id,results};
    save();
    render(true);
  } else if (form.id==='daily-task') {
    const deliverable=String(values.get('deliverable')).trim();
    if (!deliverable) {
      form.elements.deliverable.focus();
      return;
    }
    const {track,day}=form.dataset;
    (data.dailyWork[track] ??= {})[day]=deliverable;
    save();
    location.hash='ten-days/'+track;
  } else if (form.id==='career-form') {
    const goal=String(values.get('goal')).trim();
    if (!goal) {
      document.querySelector('#career-error').textContent='请写下具体想完成的工作。';
      return;
    }
    const track=values.get('track'), level=values.get('level');
    const existing=data.careers.find(item=>item.goal===goal && item.track===track && item.level===level);
    const profile=existing || {id:Date.now().toString(36),goal,track,level,step:0};
    if (!existing) data.careers.push(profile);
    data.activeCareer=profile.id;
    save();
    location.hash='career/'+profile.id;
  } else if (form.id==='career-task') {
    const profile=data.careers.find(item=>item.id===location.hash.split('/')[1]);
    const submission=Object.fromEntries(values);
    if (!submission.deliverable.trim()) {
      form.elements.deliverable.focus();
      return;
    }
    profile.submission=submission;
    profile.feedback=coach.review(profile,submission);
    data.activeCareer=profile.id;
    save();
    render();
    document.querySelector('#career-review')?.focus();
  } else if(form.id==='diagnosis') {
    const progress=mutatePlan(p);
    const priorCount=progress.done.length;
    const priorPoints=totalPoints();
    // Validate a consecutive foundation. Existing progress survives a retake.
    for (const [index,[,,answer,lessonIndex]] of p.diagnosis.entries()) {
      if(Number(values.get(`d${index}`))!==answer) break;
      const id=p.lessons[lessonIndex].id;
      if(!progress.done.includes(id)) {
        progress.done.push(id);
        credit(p.id+'/'+id+'/2',false);
      }
      progress.deferred=progress.deferred.filter(item=>item!==id);
    }
    const verified=progress.done.length-priorCount;
    if (verified) celebrate(`点亮 ${verified} 项基础技能`,priorPoints);
    progress.diagnosed=true;
    data.active=p.id;
    save();
    location.hash='today';
  } else if(form.id==='note') {
    data.notes[keyOf(p,l)]=String(values.get('note')).trim();
    save();
    document.querySelector('#note-result').textContent=storageFailed?'保存失败':'已保存';
  } else if(form.id==='report') {
    const eligible=Number(values.get('eligible')), passed=Number(values.get('passed'));
    const summary=String(values.get('summary')).trim();
    const result=document.querySelector('#report-result');
    if(eligible!==3 || passed!==2 || !summary) {
      result.textContent='请先排除到期前取消的订单，逐行核对准时足量结果，并填写异常总结。';
      return;
    }
    data.reports[keyOf(p,l)]={eligible,passed,summary};
    save();
    render();
    document.querySelector('#report-result')?.scrollIntoView({block:'nearest'});
  }
});

function refreshIntelOnEntry() {
  if (['intel','signal','mission'].includes(context().page)) void refreshIntel();
}
let displayedDay=dayKey();
function refreshVisiblePage() {
  if (document.hidden) return;
  const currentDay=dayKey();
  if (currentDay!==displayedDay) {
    displayedDay=currentDay;
    if (context().page==='recap') location.hash='today';
    if (['today','me','levels','streak'].includes(context().page)) render();
  }
  refreshIntelOnEntry();
}
document.addEventListener('visibilitychange',refreshVisiblePage);
window.addEventListener('pageshow',refreshVisiblePage);
setInterval(refreshVisiblePage,15*60*1000);
window.addEventListener('hashchange',()=>{feedback=null; selected=null; render(true); refreshIntelOnEntry();});
render();
refreshIntelOnEntry();
