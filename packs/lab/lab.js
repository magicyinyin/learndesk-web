(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const main = $('main'), bar = $('bar'), dialog = $('sheet');
  const D = window.LAB_DATA;
  if (!Array.isArray(D) || D.length !== 2) {
    main.innerHTML = '<h2>课程资料暂时未能载入</h2><p>请刷新页面后重试。</p>';
    return;
  }
  const esc = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const icons = {
    arrow:'M5 12h14m-6-6 6 6-6 6', left:'m14 6-6 6 6 6', right:'m10 6 6 6-6 6',
    tick:'m4 12 5 5L20 6', cross:'M6 6l12 12M6 18 18 6', clock:'M12 6v6l4 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0',
    history:'M3 5v6h6M3.5 11a9 9 0 1 1 1 6M12 7v5l4 2',
    edit:'M14 5 19 10M4 20l5-1L21 7l-5-5L4 14Z', redo:'M5 5v6h6M5.5 11a8 8 0 1 1 1 6',
    file:'M14 3H5v18h14V8Zm0 0v6h5M9 13h6m-6 4h4', book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
    stars:'M10 5q0 8-8 8 8 0 8 8 0-8 8-8-8 0-8-8ZM18 2q0 4-4 4 4 0 4 4 0-4 4-4-4 0-4-4Z',
    lock:'M5 10h14v11H5ZM8 10V7a4 4 0 0 1 8 0v3m-4 4v3', check:'M8 12l3 3 6-6M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0',
    home:'M3 11l9-8 9 8M5 10v11h5v-7h4v7h5V10', send:'M2 11 22 2l-9 20-3-8Z M10 14 22 2',
    play:'M7 4 20 12 7 20Z', chat:'M20 14a4 4 0 0 1-4 4H9l-5 3v-5a4 4 0 0 1-1-3V7a4 4 0 0 1 4-4h9a4 4 0 0 1 4 4Zm-13-6h9m-9 5h5'
  };
  const icon = name => '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[name]+'"/></svg>';
  const btn = (action, label, cls='primary', value='', symbol='arrow', disabled=false) =>
    '<button class="'+cls+'" data-act="'+action+'" data-i="'+esc(value)+'" '+(disabled?'disabled':'')+'>'+label+(symbol?icon(symbol):'')+'</button>';
  const bland = (action,label,value='',symbol='') => btn(action,label,'plain',value,symbol);
  const badge = msg => '<span class="badge">'+esc(msg)+'</span>';
  const pad = n=>String(n).padStart(2,'0');
  const key='learndesk.worklab.v1';
  const empty=()=>({goal:'',level:0,records:{}});
  function earned(unit){
    const awards = db.awards ??= {};
    if(awards[unit])return false;
    awards[unit]=new Date().toLocaleDateString('sv-SE');
    return true;
  }
  let db=empty(), current='', t, s, page='home', scene=0, timer, api=null, pending=null;
  try {
    const stored=JSON.parse(localStorage.getItem(key));
    if(stored?.records) db=stored;
  }catch{ $('save-alert').hidden=false }
  function save(){
    try { localStorage.setItem(key,JSON.stringify(db)); $('save-alert').hidden=true }
    catch { $('save-alert').hidden=false }
  }
  function toast(text){
    clearTimeout(timer); $('toast').textContent=text;
    timer=setTimeout(()=>{ $('toast').textContent='' },2800);
  }
  function showSheet(title, body){
    dialog.innerHTML='<div class="flex"><h2 id="sheet-title">'+esc(title)+'</h2>'+btn('close','','close','','cross').replace('<button ','<button aria-label="关闭" ')+'</div>'+body;
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;
  }
  const levelNames=['刚入门','有些经验','能独立完成'];
  const trackName=id=>id==='buyer'?'采购':'商务英语';
  const stages=['能力诊断','专属路径','职场实战','复盘批改'];
  const newRun=(goal,level,history=[])=>({goal,level,history,phase:'quiz',answers:[],drills:{},reads:[],turns:[],choice:null,answer:'',question:0});
  const progress=r=>({quiz:'诊断中',plan:'继续学习',lesson:'继续练习',job:'继续实战',write:'继续写作',result:'查看复盘'}[r.phase]||'继续');
  const questionPassed=i=>s.answers[i]===t.skills[i].answer;
  const words={
    buyer:[/报价|成本|铜价|核算|数据|涨价/,/谈判|沟通|询价|议价|供应商/,/计划|交付|断供|库存|备选|风险|保供/],
    english:[/语气|道歉|礼貌|致歉|投诉/,/时间|承诺|期限|交付|进度|延期|汇报/,/确认|行动|推进|跟进|反馈/]
  };
  const priority=()=>words[t.id].findIndex(re=>re.test(s.goal));
  const route=()=>[0,1,2].sort((a,b)=>(Number(questionPassed(a))-Number(questionPassed(b)))||Number(b===priority())-Number(a===priority())||a-b);
  const nextSkill=()=>route().find(i=>!s.drills[i] && (!questionPassed(i) || s.level===0 || (s.level===1 && i===priority())));
  const complete=()=>s.turns.length===2 && s.choice!=null;
  function openTrack(id,restart=false){
    t=D.find(x=>x.id===id);
    if(!t) return;
    current=id;
    const r=db.records[id];
    if(!r || restart) db.records[id]=newRun(db.goal.trim()||t.goal,db.level,r?.history);
    s=db.records[id]; scene=s.skill??0;
    go(s.phase);
  }
  function go(next){
    page=next;
    if(next!=='home'){s.phase=next; s.skill=scene}
    db.at=next==='home'?'':current; save(); render();
  }
  const labels = {quiz:0,plan:1,lesson:1,job:2,write:2,result:3};
  function render(){
    if(dialog.open)dialog.close();
    const home=page==='home';
    bar.innerHTML='<div class="frame flex">'+(home?'<div class="logo"><img alt="" src="mark.svg">LearnDesk</div>':bland('home',icon('left')+'实战首页'))+
      (home?'<div class="nav-actions">'+bland('history',icon('history')+'练习记录')+'<a href="https://magicyinyin.github.io/learndesk-web/#today">回到今天'+icon('right')+'</a></div>':
      '<b>'+trackName(current)+'</b>'+bland('history',icon('history')+'记录'))+'</div>';
    main.className=home?'start':page;
    main.innerHTML=(home?'':'<nav class="steps" aria-label="学习进度">'+stages.map((x,i)=>'<span class="'+(i===labels[page]?'now':i<labels[page]?'past':'')+'" '+(i===labels[page]?'aria-current="step"':'')+'>'+(i<labels[page]?icon('tick'):pad(i+1)+' ')+x+'</span>').join('')+'</nav>')+
      ({home:landing,quiz:quiz,plan:plan,lesson:lesson,job:job,write:write,result:result})[page]();
    if(home)recommend();
    document.title=(home?'职场实战':trackName(current)+' · '+stages[labels[page]])+' · LearnDesk';
    window.scrollTo({top:0,behavior:'instant'}); main.focus({preventScroll:true});
  }
  function landing(){
    return '<section class="intro"><div class="eyebrow">'+icon('stars')+'职场实战</div><h1>今天，想练哪件事？</h1><p>用 3 道题找准起点，走进工作现场，提交方案并获得反馈。</p></section>'+
      '<section class="composer"><label class="goal">'+icon('edit')+'<input id="goal" placeholder="写下职业目标，或直接选一个场景" aria-label="职业目标" maxlength="120" value="'+esc(db.goal)+'"></label>'+
      '<div class="level"><span>我的基础</span><div role="group" aria-label="我的基础">'+levelNames.map((x,i)=>'<button data-act="level" data-i="'+i+'" aria-pressed="'+(i===db.level)+'">'+x+'</button>').join('')+'</div></div></section>'+
      '<div id="advice" role="status"></div><section class="tracks">'+D.map(x=>{
        const r=db.records[x.id], buyer=x.id==='buyer';
        return '<article class="track '+x.id+'"><div class="trackhead"><span class="category">'+trackName(x.id)+'</span><span id="rec-'+x.id+'"></span></div><img src="'+x.id+'.svg" alt=""><h2>'+(buyer?'供应商突然要涨价':'客户还在等报告')+'</h2><p>'+(buyer?'铜价涨了 5%，报价却涨了 8%。帮经理决定怎么谈、怎么保供。':'完整报告无法按时交付。用一封英文邮件回应客户，重新约定时间。')+'</p><div class="trackfoot">'+btn('open',r?progress(r):'开始体验','primary',x.id,r?'arrow':'play')+(r?bland('new','重新诊断',x.id):'<small>'+icon('clock')+'约 8 分钟</small>')+'</div></article>'
      }).join('')+'</section><footer>'+icon('lock')+'情境与数据均为虚构。进度只保存在本浏览器。</footer>';
  }
  function recommend(){
    const g=db.goal.trim(),id=/英语|英文|邮件|客户|商务|english|email|mail|client/i.test(g)?'english':/采购|保供|交付|订单|成本|供应|涨价|议价|报价|库存|铜|采购|sourcing|buyer/i.test(g)?'buyer':'';
    for(const x of D)$('rec-'+x.id).textContent=id===x.id?'推荐':'';
    if(!g){$('advice').replaceChildren();return}
    $('advice').textContent=(id?'按目标推荐「'+trackName(id)+'」':'目前可从下方两个场景中任选一个')+
      (Object.keys(db.records).length?'。继续学习保留原目标，重新诊断应用新设置。':'。');
  }
  function answers(list,act,selected,correct,why){
    const done=selected!=null,ok=selected===correct;
    return '<div class="options">'+list.map((x,i)=>'<button class="option '+(done&&i===correct?'good':selected===i?'bad':'')+'" data-act="'+act+'" data-i="'+i+'" '+(done?'disabled':'')+'><span class="letter">'+(done&&i===correct?icon('tick'):String.fromCharCode(65+i))+'</span><span>'+esc(x)+'</span></button>').join('')+'</div>'+
    (done?'<section class="insight '+(!ok?'amber':'')+'"><strong>'+(ok?'判断正确':'留意这个细节')+'</strong><p>'+esc(why)+'</p></section>':'');
  }
  function quiz(){
    const i=s.question,k=t.skills[i],marked=s.answers[i]!=null;
    return '<section class="panel"><div class="flex">'+badge(k.name)+'<small>第 '+(i+1)+' / 3 题</small></div><h1>'+esc(k.question)+'</h1>'+
      answers(k.options,'reply',s.answers[i],k.answer,k.why)+(marked?btn('next',i<2?'下一题':'查看我的路径','primary wide'):'')+'</section><div class="under">'+esc(s.goal)+'</div>';
  }
  function plan(){
    const order=route(),n=nextSkill(),weak=order.filter(i=>!questionPassed(i)&&!s.drills[i]),score=order.filter(questionPassed).length;
    const rationale=weak.length?'先补'+weak.map(i=>'「'+t.skills[i].name+'」').join('、')+'。'+(s.level?'已答对的技能可直接带入实战。':'其他技能也安排一次短练习。'):
      n==null?'本轮重点技能都已覆盖，你可以进入实战，或任选一项再练习。':'按你的基础和目标，再做一道应用题巩固「'+t.skills[n].name+'」。';
    return '<section class="panel"><div class="flex">'+badge(levelNames[s.level])+'<small>诊断答对 '+score+' / 3</small></div><h1>'+esc(s.goal)+'</h1><p>'+esc(rationale)+'</p><div class="route">'+order.map(i=>{
      const k=t.skills[i], done=s.drills[i],needed=!questionPassed(i);
      return '<button class="node '+(n===i?'focus':'')+'" data-act="lesson" data-i="'+i+'"><span class="stepicon">'+icon(done?'check':'book')+'</span><span><b>'+esc(k.title)+'</b><small>'+esc(k.name)+' · '+(done?'已练习':needed?'建议补强':n===i?'重点巩固':'诊断通过')+'</small></span>'+icon('right')+'</button>'
    }).join('')+'</div><div class="brief">'+icon('chat')+'<div><small>最终任务</small><b>'+esc(t.jobTitle)+'</b></div></div>'+
      (n==null?btn('job',complete()?'回到工作现场':'进入职场实战','primary wide'):btn('lesson','开始练习 · '+esc(t.skills[n].name),'primary wide',n))+
      '<div class="flex end">'+bland('new','重新诊断',current,'redo')+(n==null?'':bland('job','直接试试实战','','arrow'))+'</div></section>';
  }
  function lesson(){
    const k=t.skills[scene],chosen=s.exercise, done=chosen!=null;
    return '<section class="panel">'+bland('plan',icon('left')+'回到路径')+'<h1>'+esc(k.title)+'</h1><p>'+esc(k.teaching)+'</p><div class="insight"><strong>看个例子</strong><p>'+esc(k.example)+'</p></div><h2>'+esc(k.drill)+'</h2>'+
      answers(k.choices,'drill',chosen,k.correct,k.explanation)+(done?(chosen===k.correct?btn('plan','回到我的路径','primary wide'):btn('retry','再试一次','primary wide','','redo')):'')+'</section>';
  }
  function worksheet(){
    const buyer=current==='buyer',value=s.slider??(buyer?108:15);
    return '<details class="sheet-tool" '+(s.toolOpen?'open':'')+'><summary>'+icon('stars')+(buyer?'试算不同报价':'推演摘要发送时间')+icon('right')+'</summary>'+
      '<label for="estimate">'+(buyer?'假设单价（元 / 件）':'周四发送时间（伦敦时间）')+'</label>'+
      '<input id="estimate" type="range" min="'+(buyer?100:13)+'" max="'+(buyer?110:17)+'" step="1" value="'+value+'">'+
      '<output for="estimate" id="effect">'+estimate(value)+'</output><small>拖动试算，只影响预览。</small></details>';
  }
  function estimate(value){
    if(current==='buyer'){
      const fmt=n=>n.toLocaleString('zh-CN');
      const delta=(value-102)*2000;
      return '<b>¥'+value+' × 2,000 件 = ¥'+fmt(value*2000)+'</b><p>比原预算增加 '+fmt((value-100)*2000)+' 元。铜材涨价可解释每件 40 × 5% = 2 元，'+
        (delta>0?'另有 '+fmt(delta)+' 元缺少依据。':delta<0?'这一报价低于按铜价传导的单价。':'这一报价与铜材增量吻合。')+'</p>';
    }
    const hours=16-value;
    return '<b>'+value+':00 · '+(hours>0?'会前留出 '+hours+' 小时':hours<0?'会议已开始 '+(-hours)+' 小时':'刚好到开会时间')+'</b><p>'+
        (value<15?'团队只承诺下午 3 点前给出摘要。提前发送需要再次确认。':value===15?'符合团队承诺。可以写 “by 3 pm today”，并注明 London time。':'客户需要在 4 点开会前拿到核心发现。应把摘要与完整稿分开承诺。')+'</p>';
  }
  function evidence(){
    return '<aside class="files"><h3>'+icon('file')+'任务资料</h3>'+t.resources.map((r,i)=>'<details data-index="'+i+'" '+(s.open===i?'open':'')+'><summary>'+esc(r.title)+'<span>'+(s.reads.includes(i)?icon('check'):icon('right'))+'</span></summary><p>'+esc(r.body)+'</p></details>').join('')+worksheet()+'</aside>';
  }
  function bubble(name,msg,own=false){
    return '<div class="message '+(own?'own':'')+'"><small>'+esc(name)+'</small><p>'+esc(msg)+'</p></div>';
  }
  function job(){
    const n=s.turns.length,r=t.rounds[n],d=t.decisions[s.choice];
    const dialogue=s.turns.map((o,i)=>{
      const round=t.rounds[i],a=round.options[o];
      return bubble(round.speaker,round.message)+bubble('我',a.label,true)+bubble(round.speaker,a.reply)+'<div class="impact">'+icon('stars')+esc(a.impact)+'</div>';
    }).join('');
    const controls=r?bubble(r.speaker,r.message)+'<h3>你怎么回应？</h3>'+r.options.map((x,i)=>btn('turn',esc(x.label),'response',i,'right')).join(''):
      d?'<div class="insight"><strong>'+esc(d.label)+'</strong><p>'+esc(d.impact)+'</p></div>'+btn('write','开始写作','primary wide'):
      '<h3>作出你的决定</h3>'+t.decisions.map((x,i)=>btn('decision','<span><b>'+esc(x.label)+'</b><small>'+esc(x.detail)+'</small></span>','response',i,'right')).join('');
    return '<div class="workspace"><div class="briefing">'+bland('plan',icon('left')+'我的路径')+'<h1>'+esc(t.jobTitle)+'</h1>'+badge('你是'+t.role)+'<p>'+esc(t.brief)+'</p>'+evidence()+'</div><div class="panel conversation"><div class="flex"><h2>工作现场</h2><small>模拟对话 · '+(n<2?('第 '+(n+1)+' 轮'):'决策')+'</small></div>'+dialogue+'<div id="turn">'+controls+'</div>'+(n?bland('replay','重演本次对话','','redo'):'')+'</div></div>';
  }
  function write(){
    const d=t.decisions[s.choice];
    return '<div class="workspace"><div class="briefing">'+bland('job',icon('left')+'查看对话')+'<h1>'+esc(t.jobTitle)+'</h1><div class="insight"><strong>'+esc(d.label)+'</strong><p>'+esc(d.impact)+'</p></div>'+evidence()+'</div><section class="panel"><h2>提交你的'+(current==='buyer'?'方案':'邮件')+'</h2><p>'+esc(t.assignment)+'</p><textarea id="answer" maxlength="2500" rows="9" aria-label="作业内容" placeholder="'+(current==='buyer'?'写下决策依据、应对方案与下一步安排…':'Dear …')+'">'+esc(s.answer)+'</textarea><div class="flex"><small>仅使用虚构资料</small><small id="count">'+s.answer.length+' / 2500</small></div>'+btn('submit','提交并查看批改','primary wide','','send',!s.answer.trim())+'<p class="note">先在本机逐项核对。你也可以在复盘页选择 AI 深度批改。</p></section></div>';
  }
  // Keep the local score auditable. No free-text content is sent when scoring.
  const weights=[20,20,15,15];
  function evaluate(id,input){
    const a=input.normalize('NFKC').toLowerCase().replace(/[\u200b-\u200d]/g,'').replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim();
    if(id==='buyer'){
      const text=a.replace(/\s/g,'').replace(/百分之(四十|二|五|八)/g,(_,v)=>({'四十':'40','二':'2','五':'5','八':'8'}[v])+'%');
      const pct=v=>new RegExp('(?:^|[^.\\d])'+v+'(?:\\.0+)?%').test(text);
      return [
        pct(2)&&pct(40)&&pct(5)&&!/(?:不应|绝非|不是|并非|不等于)2%/.test(text),
        pct(8)&&/(?:拆|明细|分解|核实|核价|依据|凭证|证据|解释|拒绝|不接受|不认可|无法接受|不批准|不支持|暂缓|不同意|暂不|谈判|协商|议价|重新报价|核查|复核|质疑|重新核算|成本构成|breakdown)/i.test(text),
        /(?:^|[^\d])(?:7|七)(?:个工作|自然)?[天日]/.test(text)&&/(备选|备供|备用|替代|二供|第二家|保供|催货|加急|锁定|调拨|备货|安全库存|应急|补货|分批|备援|备胎|备份|第二供应商|转单|双供|短单|询价|下单|缺口|紧急)/.test(text),
        /(采购|我|经理|计划员|负责人|同事|供应商|专员|小组|主管|团队)/.test(text)&&/(今[天日晨晚上]|明[天日早晚]|午前|上午|下午|下班前|周[一二三四五六日天]|本周|下周|\d{1,2}[:点时]\d{0,2}|\d+(?:小时|天内|日内)|截止至|中午)/.test(text)&&/(负责|落实|回复|联系|反馈|回报|汇报|跟进|确认|提交|核[实算价对]|提供|完成|答复|协调|索取|更新|通知|启动|沟通|同步|上报|安排|要求|谈判|询价)/.test(text)
      ];
    }
    const sentences=a.replace(/([ap])\.\s*m\.?/g,'$1m').replace(/\b(fri|thu)\./g,'$1').split(/[.!?。！？;\n]/).flatMap(x=>x.split(/(?:\s+and\s+|,\s*)(?=(?:the |a |our |your )?(?:full|final|complete|summary|brief)\b)/)).map(x=>x.trim()).filter(x=>!/\b(cannot|can't|won't|not|after|unable)\b/.test(x));
    return [
      /\b(?:apologi[sz](?:e|es|ing)|apology|sorry|regret)\b/.test(a)&&/\b(?:delay\w*|late|behind|miss\w*|unable|cannot|can't|won't|inconvenience|postpon\w*|wait\w*|setback)\b/.test(a),
      sentences.some(x=>/\b(?:summary|interim|highlights|outline|brief|overview|preliminary|update|recap)\b/.test(x)&&/\b(?:3(?::00)?\s*pm|15:00|three (?:pm|this afternoon))\b/.test(x)&&/\b(?:today|this afternoon|thurs(?:day)?|thu)\b/.test(x)),
      sentences.some(x=>/\b(?:full|final|complete|completed|detailed|entire)\b/.test(x)&&/\breport\b/.test(x)&&/\b(?:friday|fri)\b/.test(x)&&/\b(?:noon|midday|12(?::00)?\s*pm|12:00)\b/.test(x)),
      /\b(?:please|could you|would you|can you|kindly|will you|may i ask|let me know|let us know|does (?:this|that)|would (?:this|that)|is (?:this|that))\b.{0,90}\b(?:confirm\w*|work\w*|suit\w*|accept\w*|okay|ok|agree\w*|convenient|fine)\b/.test(a)||/\b(?:does|would|will|is)\b.{0,50}\b(?:work for you|acceptable|convenient for you)\b/.test(a)
    ];
  }
  function submit(){
    if(!s.answer.trim() || !complete())return;
    const checks=evaluate(current,s.answer);
    const choices=[...s.turns.map((o,i)=>t.rounds[i].options[o]),t.decisions[s.choice]];
    const job=choices.reduce((n,item)=>n+item.points,0);
    const work=checks.reduce((n,x,i)=>n+(x?weights[i]:0),0);
    const grade={time:Date.now(),goal:s.goal,answer:s.answer,checks,job,work,choices,score:job+work,passed:job+work>=80&&checks.every(Boolean)};
    if(grade.passed)grade.newAward=earned('lab-pass/'+current);
    s.history.unshift(grade); s.history=s.history.slice(0,30);
    go('result'); checkService();
  }
  function criteria(track,r){
    return track.rubric.map((x,i)=>{
      const ok=r.checks[i];
      return '<article class="criterion '+(ok?'':'miss')+'"><div class="flex"><b>'+icon(ok?'check':'edit')+esc(x.title)+'</b><small>'+(ok?'已识别 · +'+weights[i]:'待核对')+'</small></div>'+(ok?'':'<p>'+esc(x.hint)+'</p><div class="quote">'+esc(x.example)+'</div>')+'</article>'
    }).join('');
  }
  function outcomes(r){
    return '<details class="breakdown"><summary>沟通与决策 · '+r.job+' / 30 '+icon('right')+'</summary>'+r.choices.map(x=>'<div class="criterion"><b>'+esc(x.label)+' · '+x.points+'/10</b><p>'+esc(x.impact)+'</p></div>').join('')+'</details>';
  }
  function aiFeedback(r){
    if(!r.ai)return '';
    return '<section class="ai"><h3>'+icon('stars')+'AI 导师批改</h3><small>'+esc(r.provider)+' · 建议仅供参考，请核对数字和承诺。</small>'+['strengths','improvement','revision','followUp'].map((key,i)=>'<h4>'+['原稿点评','下一步建议','参考改写','追问'][i]+'</h4><p class="preserve">'+esc(r.ai[key])+'</p>').join('')+'</section>';
  }
  function mentor(r){
    if(r.ai)return aiFeedback(r);
    if(pending===r)return '<div class="insight"><strong>导师正在阅读你的作业…</strong><p>模型首次启动可能需要一些时间。你可以先查看上面的逐项反馈。</p></div>';
    if(!api)return '<p class="note">正在检查 AI 导师是否可用…</p>';
    if(!api.available)return '<div class="mentor"><strong>'+icon('stars')+'AI 导师暂不可用</strong><p>'+(api.loading?'本机模型正在加载，可稍后再试。':'此入口未连接模型，作业未发送。请在已启用模型服务的 Mac 本地版使用 AI 深度批改。')+'</p>'+bland('status','重新检查','','redo')+'</div>';
    return '<div class="mentor"><strong>'+icon('stars')+'AI 导师 · '+esc(api.provider)+'</strong><p>获取针对原文的点评、改写与追问。</p>'+btn('consent','请求 AI 深度批改','outline','','stars')+'</div>';
  }
  function result(){
    const r=s.history[0],previous=s.history[1],miss=r.checks.findIndex(x=>!x);
    const target=(current==='buyer'?[0,1,2,2]:[0,1,1,2])[miss];
    return '<div class="workspace"><section class="briefing"><div class="score"><small>本机规则评分</small><div class="total">'+r.score+'<span> / 100</span></div><h1>'+(r.passed?'这次任务通过了':miss>=0?'补齐关键信息':'再练一次现场决策')+'</h1><p>'+(r.passed?(r.newAward?'首次通过，获得 20 星光。':'')+'四项要点均已识别。试试换一种应对方式，看看结果如何变化。':miss>=0?esc(t.rubric[miss].hint):'作业已覆盖四项要点。回看对话中的取舍，再试一个更稳妥的决定。')+'</p>'+(previous?'<div class="diff">上次 '+previous.score+' 分 · 本次 '+(r.score>previous.score?'+':'')+(r.score-previous.score)+' 分</div>':'')+'</div>'+
      '<div class="actions">'+btn('write','修改并重交','primary wide','','edit')+(miss>=0?btn('lesson','补练 · '+esc(t.skills[target].name),'outline wide',target,'book'):'')+btn('replay','重新演练','outline wide','','redo')+bland('home','换一个场景','','arrow')+'</div></section>'+
      '<section class="panel"><h2>这次表现如何？</h2>'+outcomes(r)+'<h3>书面交付 · '+r.work+' / 70</h3>'+criteria(t,r)+'<p class="note">本机按关键词和数字核对，可能漏掉同义表达或上下文。四项均命中且总分达到 80 分即可通过。</p>'+
      '<div id="mentor">'+mentor(r)+'</div><details class="sample"><summary>对照我的原稿和范例'+icon('right')+'</summary><h4>我的原稿</h4><p class="preserve">'+esc(r.answer)+'</p><h4>参考范例</h4><p class="preserve">'+esc(t.sample)+'</p></details></section></div>';
  }
  function refreshMentor(){
    if(page==='result'&&$('mentor'))$('mentor').innerHTML=mentor(s.history[0]);
  }
  async function checkService(){
    api=null; refreshMentor();
    const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),4500);
    try {
      if(!/^https?:$/.test(location.protocol)||!['localhost','127.0.0.1','[::1]'].includes(location.hostname))throw Error();
      const response=await fetch('/api/coach/status',{signal:controller.signal,credentials:'omit',redirect:'error',cache:'no-store'});
      if(!response.ok)throw Error();
      const x=await response.json();
      api={provider:String(x.provider||'模型服务'),loading:x.loading,available:x.available===true};
    }catch{api={available:false}}
    finally{clearTimeout(timeout);refreshMentor()}
  }
  function requestAI(){
    if(pending){toast('导师正在批改上一份作业，请稍后再试。');return}
    if(!api?.available||!s.history.length)return;
    const r=s.history[0];
    showSheet('允许本次 AI 批改？','<p>本次会把模拟任务、选择结果、这份作业和评分标准交给「'+esc(api.provider)+'」处理。不会包含你的个人目标或其他记录。</p><p>请先检查原文，移除真实姓名、公司信息或其他敏感内容。</p><details class="sample"><summary>查看即将提交的原文'+icon('right')+'</summary><p class="preserve">'+esc(r.answer)+'</p></details>'+btn('ai','同意并批改本次作业','primary wide','','send')+btn('close','暂不提交','plain wide','',''));
  }
  async function runAI(){
    if(!api?.available||pending||page!=='result')return;
    const r=s.history[0],provider=api.provider;
    const payload={scenario:t.jobTitle,context:[t.brief,t.assignment,...t.resources.map(x=>x.body),...r.choices.map(x=>x.label+' '+x.impact)].join('\n').slice(0,2500),submission:r.answer,rubric:t.rubric.map((x,i)=>(x.title+'，规则'+(r.checks[i]?'已识别':'未识别')+'。'+x.hint+' 参考表述 '+x.example).slice(0,300))};
    pending=r;dialog.close();refreshMentor();
    const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),150000);
    try{
      const response=await fetch('/api/coach',{method:'POST',redirect:'error',credentials:'omit',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:controller.signal});
      if(!response.ok)throw Error();
      const x=await response.json();
      if(!['strengths','improvement','revision','followUp'].every(k=>typeof x[k]==='string'&&x[k].trim()))throw Error();
      r.ai=Object.fromEntries(['strengths','improvement','revision','followUp'].map(k=>[k,x[k].slice(0,3200)]));
      r.provider=provider;save();toast('AI 批改已保存在练习记录中');
    }catch{toast('本次 AI 批改未完成，已保留本机反馈。请稍后重试。')}
    finally{clearTimeout(timeout);pending=null;refreshMentor()}
  }
  function showHistory(){
    const all=D.flatMap(x=>(db.records[x.id]?.history||[]).map((r,i)=>({x,r,i}))).sort((a,b)=>b.r.time-a.r.time);
    showSheet('练习记录',all.length?'<p>每个场景保留最近 30 份作业和反馈。</p>'+all.map(({x,r,i})=>'<button class="node" data-act="review" data-i="'+x.id+','+i+'"><span class="stepicon">'+r.score+'</span><span><b>'+trackName(x.id)+(r.ai?' · 已批改':'')+'</b><small>'+esc(new Date(r.time).toLocaleString('zh-CN',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}))+' · '+esc(r.goal)+'</small></span>'+icon('right')+'</button>').join(''):'<div class="empty">'+icon('history')+'<h3>还没有交过作业</h3><p>完成一次实战，即可在这里回顾原稿、决策和修改建议。</p></div>');
  }
  function review(value){
    const [id,index]=value.split(','),track=D.find(x=>x.id===id),r=db.records[id].history[index];
    showSheet(trackName(id)+' · '+r.score+' 分',bland('history',icon('left')+'全部记录')+'<h3>'+esc(r.goal)+'</h3><p class="preserve">'+esc(r.answer)+'</p>'+outcomes(r)+criteria(track,r)+aiFeedback(r));
  }
  document.addEventListener('input',e=>{
    if(e.target.id==='estimate'){
      s.slider=Number(e.target.value); $('effect').innerHTML=estimate(s.slider);save();
    }
    if(e.target.id==='goal'){db.goal=e.target.value; save(); recommend()}
    if(e.target.id==='answer'){
      s.answer=e.target.value; save(); $('count').textContent=s.answer.length+' / 2500';
      main.querySelector('[data-act="submit"]').disabled=!s.answer.trim();
    }
  });
  document.addEventListener('toggle',e=>{
    const d=e.target;
    if(d.classList?.contains('sheet-tool')&&d.isConnected&&s){s.toolOpen=d.open; save();return}
    if(d.dataset?.index==null||!d.isConnected||!s)return;
    if(!d.open){ if(s.open===Number(d.dataset.index)){s.open=null;save()}return }
    const i=Number(d.dataset.index);
    if(!s.reads.includes(i))s.reads.push(i);
    d.querySelector('summary span').innerHTML=icon('check');
    s.open=i;save();
  },true);
  document.addEventListener('click',e=>{
    const b=e.target.closest('button[data-act]'); if(!b||b.disabled)return;
    const value=b.dataset.i,i=Number(value);
    switch(b.dataset.act){
      case 'home': go('home');break;
      case 'level': db.level=i;save();main.querySelectorAll('[data-act="level"]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));recommend();break;
      case 'open': openTrack(value);break;
      case 'new': {
        if(page!=='home'){ db.level=s.level;db.goal=s.goal }
        showSheet('重新诊断'+trackName(value)+'？','<p>当前未提交的内容和演练进度将重置。已提交的作业与反馈会保留。</p><div class="insight"><strong>'+esc(db.goal.trim()||D.find(x=>x.id===value).goal)+'</strong><p>'+levelNames[db.level]+'</p></div>'+btn('restart','确认重新诊断','primary wide',value)+btn('close','取消','plain wide','',''));break;
      }
      case 'restart':openTrack(value,true);break;
      case 'reply':s.answers[s.question]=i;save();render();break;
      case 'next':if(s.question<2){s.question++;go('quiz')}else go('plan');break;
      case 'lesson':scene=i;s.exercise=null;go('lesson');break;
      case 'plan':go('plan');break;
      case 'drill':s.exercise=i;if(i===t.skills[scene].correct){s.drills[scene]=true;earned('lab-drill/'+current+'/skill'+scene)}save();render();main.querySelector('.lesson .wide')?.scrollIntoView({block:'end'});break;
      case 'retry':s.exercise=null;go('lesson');break;
      case 'job':go('job');break;
      case 'turn':s.turns.push(i);go('job');$('turn').scrollIntoView({block:'end'});break;
      case 'decision':s.choice=i;go('job');$('turn').scrollIntoView({block:'end'});break;
      case 'replay':showSheet('重演本次对话？','<p>你会回到第一轮沟通，重新选择回应与决策。原稿、资料与已交作业都会保留。</p>'+btn('rewind','从第一轮开始','primary wide')+btn('close','取消','plain wide','',''));break;
      case 'rewind':s.turns=[];s.choice=null;go('job');break;
      case 'write':go('write');break;
      case 'submit':submit();break;
      case 'history':showHistory();break;
      case 'review':review(value);break;
      case 'close':dialog.close();break;
      case 'status':checkService();break;
      case 'consent':requestAI();break;
      case 'ai':runAI();break;
    }
  });
  const resume=db.at&&D.find(x=>x.id===db.at)&&db.records[db.at];
  if(resume){openTrack(db.at);if(page==='result')checkService()}else render();
})();
