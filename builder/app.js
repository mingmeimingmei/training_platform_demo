const icons = {
  file: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6M8 12h8M8 16h6',
  external: 'M5 19 19 5M6 5h13v13',
  down: 'M12 4v16M5 13l7 7 7-7',
  right: 'M4 12h16M13 5l7 7-7 7',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  reset: 'M3 4v6h6M3 10a9 9 0 1 1 2 8',
  shield: 'M12 2 3 6v6q0 6 9 10 9-4 9-10V6zM8 12l3 3 5-6',
  dashboard: 'M4 20V10M12 20V4M20 20v-7',
  folder: 'M2 7V5a2 2 0 0 1 2-2h5l3 3h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2zM2 10h20',
  send: 'M22 2 2 10l9 3 3 9zM11 13 22 2',
  calendar: 'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM7 3v4m10-4v4M3 10h18',
  monthly: 'M3 4h18v16H3zM3 9h18M3 14h18M9 9v11',
  upload: 'M12 16V3m-5 5 5-5 5 5M3 15v6h18v-6',
  chevron: 'm6 9 6 6 6-6',
  people: 'M15 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M12.5 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM16 3a4 4 0 0 1 0 8m2 3q4 1 4 7',
  award: 'M20 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM7 17l-1 5 6-2 6 2-1-5M9 10l2 2 4-4',
  money: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM8 7l4 5 4-5M8 12h8m-8 3h8m-4-3v6',
  close: 'm6 6 12 12M18 6 6 18',
  plus: 'M12 4v16M4 12h16',
  copy: 'M9 9h12v12H9zM5 15H3V3h12v2',
};
const icon = name => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[name]}"/></svg>`;
const escapeHTML = value => String(value).replace(/[&<>"']/g, char => `&#${char.charCodeAt(0)};`);
const select = selector => document.querySelector(selector);
const panel = select('#panel');
const dialog = select('dialog');
const tabs = {dashboard: '数据看板', folder: '项目管理', people: '学员管理', calendar: '考试日程', monthly: '月度报表', award: '成绩管理', send: '开班通知', file: '开班统计'};
const screens = [
  ['数据看板', 'screens/dashboard.webp', '汇总项目进度、学员人数、考试通过率和认证类型分布。'],
  ['项目管理', 'screens/projects.webp', '按客户、认证类型和项目状态筛选班次，查看预计人数、培训周期和开班安排。'],
  ['学员管理', 'screens/students.webp', '从 Excel 导入报名信息，按项目查看学员单位、考试城市及通过情况。'],
  ['成绩比对', 'screens/score_compare.webp', '对照 CISP 通过名单，区分本班通过人员、未匹配学员和非本班人员。', 'compare'],
  ['证书管理', 'screens/certificates.webp', '批量上传证书、OCR 识别字段、关联学员并标记 90 天内到期的证书。'],
  ['CISP 子平台', 'screens/cisp-dashboard.webp', '串联建班、学员录入、题库开通、排考、成绩录入和证书管理六个步骤。'],
  ['考试日程', 'screens/cisp-exam_list.webp', '按城市和日期查看考场、报名截止日和各场次人数。', 'schedule'],
  ['月度报表', 'screens/cisp-exam_monthly.webp', '导入报名名单，核对各城市初考、补考人数，导出当月或单场考试名单。', 'registrations'],
];
function displayScreen(index) {
  const [label, path, caption, action] = screens[index];
  select('#try-screen').hidden = !action;
  select('#try-screen').dataset.action = action || '';
  select('#screens').innerHTML = screens.map(([name], position) => `<button data-screen="${position}" aria-pressed="${position === index}">${name}</button>`).join('');
  select('#screen').innerHTML = `<img alt="${label} · 原平台截图" width="1536" height="960" src="${path}">`;
  select('#caption').textContent = caption;
}
function enlarge() {
  const image = select('#screen img');
  openDialog(image.alt, `<div class="zoom"><img src="${image.src}" alt="${image.alt}"></div>`, 'lightbox');
}
const months = [1, 2, 3, 4, 5, 6];
const statuses = ['已完成', '进行中', '待开班'];
const courses = ['杭州 CISP 认证班', '南京 CISP-PTE 认证班', '上海 CISAW 认证班', '北京 CISP-A 认证班', '广州 CCRC 认证班', '深圳 CISP-DSG 认证班', '武汉 CSERE 认证班', '南京 CISP 认证班', '上海 CISP-A 认证班', '北京 CISAW 认证班', '广州 CISP 认证班', '深圳 CISP-PTE 认证班', '武汉 CISAW 认证班', '杭州 CSERE 认证班'];
const roster = '林晓 周宁 顾辰 徐可 苏晴 陆扬 沈禾 唐悦 宋岩 方晨 程安 夏言'.split(' ');
const sampleList = [...roster.slice(0, 9), '许蓝'].join('、');
function sampleProjects(month) {
  const count = [7, 8, 11, 9, 13, 12, 14][month];
  return Array.from({length: count}, (_, index) => {
    const students = index === 0 ? roster.length : 23 + (index * 13 + month * 7) % 32;
    const status = index < count - 5 ? 0 : index < count - 2 ? 1 : 2;
    const exams = status === 0 && index !== 0 ? students : 0;
    return {
      title: `${courses[index]} · ${month || 12} 月`,
      roster: index === 0,
      location: ['线上直播间 A', '创新中心 201 教室', '线上直播间 B'][index % 3],
      day: index * 2 + 1, status, students, exams,
      passed: Math.round(exams * ([.82, .86, .89, .87, .92, .90, .94][month] - (index % 3) * .02)),
      income: status === 2 ? 0 : students * (600 + index % 4 * 120),
    };
  });
}
function freshState() {
  return {view: 'award', month: 6, projects: [0, ...months].map(sampleProjects), project: 0,
    metric: 1, exams: examDesk.create(), classes: months.map(() => ({names: sampleList, passed: new Set(), preview: null}))};
}
let state = freshState();
const current = () => state.projects[state.month];
const cohort = () => state.classes[state.month - 1];
const examClass = () => current().find(project => project.roster);
const monthLabel = month => `2026 年 ${month} 月`;
const projectDate = project => `2026 年 ${state.month} 月 ${project.day} 日`;
function summary(month) {
  const projects = state.projects[month];
  const sum = field => projects.reduce((total, project) => total + project[field], 0);
  return [projects.length, sum('students'), sum('passed') / sum('exams') * 100, sum('income')];
}
const metrics = [
  {title: '培训项目', icon: 'folder', color: '#2866fc', format: String},
  {title: '培训人次', icon: 'people', color: '#8054f5', format: String},
  {title: '考试通过率', icon: 'award', color: '#0daf97', format: value => `${value.toFixed(1)}%`},
  {title: '培训收入', icon: 'money', color: '#ff9134', format: value => `¥${(value / 10000).toFixed(2)}万`},
];

function monthPicker() {
  return `<label class="picker">${icon('calendar')}<select aria-label="统计月份" id="month">${months.map(month => `<option value="${month}" ${month === state.month ? 'selected' : ''}>${monthLabel(month)}</option>`).join('')}</select>${icon('chevron')}</label>`;
}
function heading(action = '') {
  return `<div class="panel-head"><h2>${tabs[state.view]}<small>模拟数据</small></h2><div class="actions">${monthPicker()}${action}</div></div>`;
}
function kpi(metric, index) {
  const values = [0, ...months].map(month => summary(month)[index]);
  const value = values[state.month];
  const change = (value / values[state.month - 1] - 1) * 100;
  const min = Math.min(...values);
  const points = values.map((point, position) => `${position * 12},${26 - 23 * (point - min) / (Math.max(...values) - min)}`).join(' ');
  return `<button class="kpi" data-metric="${index}" aria-pressed="${index === state.metric}" style="--accent:${metric.color}">
    <span class="kpi-label"><i>${icon(metric.icon)}</i>${metric.title}</span>
    <b>${metric.format(value)}</b><span class="change">环比 <strong class="${change < 0 ? 'negative' : ''}">${change < 0 ? '↓' : '↑'} ${Math.abs(change).toFixed(1)}%</strong></span>
    <svg class="mini" viewBox="0 0 72 30" aria-hidden="true"><defs><linearGradient id="fill${index}" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".24"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs><polygon points="0,30 ${points} 72,30" fill="url(#fill${index})"/><polyline points="${points}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>
  </button>`;
}
function trend() {
  const metric = metrics[state.metric];
  const values = months.map(month => summary(month)[state.metric]);
  const interval = [5, 100, 20, 100000][state.metric];
  const top = Math.ceil(Math.max(...values) / interval) * interval;
  const points = values.map((value, index) => `${index * 100},${160 - 160 * value / top}`).join(' ');
  const unit = ['', '', '%', '万'][state.metric];
  return `<section class="card trend"><h3>${metric.title}趋势<span>2026 上半年</span></h3>
    <div class="plot">
      ${[0, 1, 2, 3, 4].map(tick => `<div class="gridline" style="bottom:${tick * 25}%"><span>${Number((top * tick / 4 / (unit === '万' ? 10000 : 1)).toFixed(1))}${unit}</span></div>`).join('')}
      <svg viewBox="0 0 500 160" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="area" x2="0" y2="1"><stop stop-color="#387cff" stop-opacity=".24"/><stop offset="1" stop-color="#387cff" stop-opacity=".02"/></linearGradient></defs><polygon points="0,160 ${points} 500,160" fill="url(#area)"/><polyline points="${points}" stroke="#326dff" stroke-width="3" stroke-linejoin="round" fill="none" vector-effect="non-scaling-stroke"/></svg>
      ${values.map((value, index) => `<button class="point" data-month="${index + 1}" style="left:${index * 20}%;--height:${value / top * 100}%" aria-pressed="${index + 1 === state.month}"><span>${index + 1}月</span><b>${metric.format(value)}</b></button>`).join('')}
    </div></section>`;
}
function dashboard() {
  const counts = statuses.map((_, status) => current().filter(project => project.status === status).length);
  const total = current().length;
  return `${heading(`<button class="primary" data-action="report">${icon('file')}生成月报</button>`)}
    <div class="metrics">${metrics.map(kpi).join('')}</div>
    <div class="charts">${trend()}
    <section class="card status"><h3>项目状态<button data-action="projects">查看项目 ${icon('right')}</button></h3>
      <div class="breakdown"><div class="donut" style="background:conic-gradient(#326dff ${counts[0] / total * 100}%, #26c7aa 0 ${(counts[0] + counts[1]) / total * 100}%, #ffb55c 0)"><div><b>${total}</b>项目总数</div></div>
      <div class="legend">${counts.map((count, index) => `<button data-status="${index}"><i class="dot tone${index}"></i>${statuses[index]}<b>${count}</b></button>`).join('')}</div></div>
    </section></div>`;
}
function projectRows(filter = '', status = '') {
  const rows = current().map((project, index) => {
    if (!project.title.toLowerCase().includes(filter.toLowerCase().trim()) || (status !== '' && project.status !== Number(status))) return '';
    const title = project.roster ? `<button data-tab="people">${project.title}</button>` : escapeHTML(project.title);
    return `<div class="row"><strong>${title}</strong><span>${state.month} 月 ${project.day} 日</span><span>${project.students} 人</span><span><i class="dot tone${project.status}"></i>${statuses[project.status]}</span><button data-notice="${index}">生成通知 ${icon('right')}</button></div>`;
  }).join('');
  return rows || '<p class="muted">没有匹配的项目，请更换关键词或状态。</p>';
}
function projects() {
  return `${heading(`<button data-action="new" class="primary">${icon('plus')}新建项目</button>`)}
    <div class="filters"><input type="search" id="search" placeholder="搜索培训项目" aria-label="搜索培训项目"><select id="status" aria-label="项目状态"><option value="">全部状态</option>${statuses.map((status, index) => `<option value="${index}">${status}</option>`).join('')}</select></div>
    <div class="rows" id="rows">${projectRows()}</div>`;
}
function newProject() {
  openDialog('新建培训项目', `<form id="project-form">
    <label>项目名称<input required name="title" maxlength="32" value="南京 CISP 认证班" pattern=".*\\S.*"></label>
    <label>上课地点<input required name="location" maxlength="40" value="线上直播间 C" pattern=".*\\S.*"></label>
    <label>${monthLabel(state.month)} · 开班日期（日）<input required type="number" min="1" max="${new Date(2026, state.month, 0).getDate()}" name="day" value="28"></label>
    <label>报名人数<input required type="number" min="1" max="999" name="students" value="30"></label>
    <p class="muted">项目以「待开班」状态创建，报名人次计入当月概览。</p>
    <button class="primary">创建项目</button></form>`);
}
function documentActions() {
  return `<div class="actions"><button data-action="copy">${icon('copy')}复制正文</button><button class="primary" data-action="print">打印 / 保存 PDF</button></div>`;
}
function notice() {
  const project = current()[state.project];
  return `${heading()}<div class="document-controls"><label>选择项目<select id="project">${current().map((item, index) => `<option value="${index}" ${state.project === index ? 'selected' : ''}>${escapeHTML(item.title)}</option>`).join('')}</select></label>${documentActions()}</div>
    <article class="paper" id="printable"><h3>${escapeHTML(project.title)} · 开班通知</h3><p>各位学员：</p><p>欢迎参加「${escapeHTML(project.title)}」，本期共 ${project.students} 人报名。请按以下安排参加培训。</p><p>开班日期：${projectDate(project)}<br>上课地点：${escapeHTML(project.location)}</p><p>请提前 10 分钟签到，并准备好练习所需的电脑。如需调整安排，请提前联系教务团队。</p><p>培训教务组 · 模拟通知</p></article>`;
}
function students() {
  const passed = cohort().passed;
  return `${heading('<button class="primary" data-action="compare">比对通过名单</button>')}
    <h3>${examClass().title}</h3><p class="muted">示例班级 · ${roster.length} 名学员，已确认通过 ${passed.size} 人，待核实 ${roster.length - passed.size} 人。</p>
    <div class="rows"><table><thead><tr><th>姓名</th><th>单位</th><th>考试城市</th><th>考试结果</th></tr></thead><tbody>${roster.map((name, index) => `<tr><td>${name}</td><td>示例单位 ${index % 3 + 1}</td><td>杭州</td><td class="${passed.has(name) ? 'passed' : ''}">${passed.has(name) ? '已通过' : '待核实'}</td></tr>`).join('')}</tbody></table></div>`;
}
function scoreCompare() {
  const {names, preview} = cohort();
  const results = preview ? `<section class="comparison" aria-live="polite">
    <h3>比对结果 · 尚未写入</h3>
    <p>只把匹配到的学员标为通过。名单里没找到的人，不能直接判定为未通过。</p>
    <p><b class="passed">本班匹配 ${preview.matched.length} 人</b>　${preview.matched.join('、') || '无'}</p>
    <p><b>本班未匹配 ${preview.missing.length} 人</b>　${preview.missing.join('、') || '无'}（保留原状态）</p>
    <p><b>非本班 ${preview.outside.length} 人</b>　${escapeHTML(preview.outside.join('、') || '无')} · 已忽略 ${preview.duplicates} 条重复记录</p>
    <div class="actions"><button class="primary" data-action="confirm" ${preview.added ? '' : 'disabled'}>${preview.added ? `确认更新 ${preview.added} 人的成绩` : '没有需要更新的成绩'}</button><button data-tab="people">查看学员</button></div></section>` : '';
  return `${heading()}<h3>CISP 考试通过名单比对</h3>
    <p class="muted">杭州班有 ${roster.length} 人，公布的名单里可能还有其他班的学员。先按姓名比对，再人工确认。本例中没有重名。</p>
    <div class="sample-list"><b>本班学员</b><p>${roster.join('、')}</p></div>
    <label for="pass-list"><b>公布的通过名单</b>（已填好示例，可直接比对）</label>
    <textarea id="pass-list" rows="2" maxlength="1000" placeholder="粘贴虚构姓名，用顿号、逗号或换行分隔">${escapeHTML(names)}</textarea>
    <div class="actions"><button class="primary" data-action="match">开始比对 ${icon('right')}</button><button data-action="example">恢复示例名单</button></div>
    <div id="analysis">${results}</div>`;
}
function match() {
  const group = cohort();
  const entries = group.names.split(/[\s、,，;；]+/).filter(Boolean);
  if (!entries.length) return toast('请先填写通过名单');
  const unique = new Set(entries);
  const matched = roster.filter(name => unique.has(name));
  group.preview = {matched, added: matched.filter(name => !group.passed.has(name)).length,
    missing: roster.filter(name => !unique.has(name)), outside: [...unique].filter(name => !roster.includes(name)),
    duplicates: entries.length - unique.size};
  render();
  select('#analysis').scrollIntoView({block: 'nearest'});
}
function confirmScores() {
  const group = cohort();
  const added = group.preview.added;
  group.preview.matched.forEach(name => group.passed.add(name));
  group.preview = null;
  const project = examClass();
  project.passed = group.passed.size;
  project.exams = group.passed.size;
  showView('people');
  toast(`已更新 ${added} 人的成绩，看板和开班统计已同步`);
}
function report() {
  const [count, students, passRate, income] = summary(state.month);
  const completed = current().filter(project => !project.status);
  const pending = current().filter(project => project.status === 2);
  const weakest = completed.filter(project => project.exams).reduce((left, right) => left.passed / left.exams < right.passed / right.exams ? left : right);
  return `${heading()}<div class="document-controls"><button data-tab="people">${icon('people')}查看学员</button>${documentActions()}</div>
    <article class="paper" id="printable"><h3>${monthLabel(state.month)} · 培训运营月报</h3>
    <h4>项目进展</h4><p>本月共 ${count} 个项目，报名 ${students} 人次，已完成 ${completed.length} 个项目，培训收入 ¥${income.toLocaleString('zh-CN')}。待开班 ${pending.length} 个，请核对开班通知及上课地点。</p>
    <h4>考试复盘</h4><p>整体通过率 ${passRate.toFixed(1)}%。已完成项目中，「${escapeHTML(weakest.title)}」通过率最低，${weakest.exams} 人参考、${weakest.passed} 人通过。建议先检查未通过学员的共性难点。</p>
    <h4>CISP 成绩核对</h4><p>${examClass().title}：已确认通过 ${cohort().passed.size} 人，待核实 ${roster.length - cohort().passed.size} 人。</p>
    <p class="muted">虚构数据 · 按规则汇总。人次按报名累计，收入按已收金额统计，通过率只计入已有明确成绩的学员。</p></article>`;
}

const views = {dashboard, folder: projects, send: notice, people: students, award: scoreCompare, file: report,
  calendar: examDesk.calendar, monthly: examDesk.monthly};
function render() {
  select('#tabs').innerHTML = Object.entries(tabs).map(([name, label]) => `<button data-tab="${name}" aria-pressed="${state.view === name}">${icon(name)}${label}</button>`).join('');
  panel.innerHTML = views[state.view]();
  const active = select('[data-tab][aria-pressed="true"]');
  select('#tabs').scrollLeft = active.offsetLeft - 12;
}
function showView(view) {
  state.view = view;
  render();
  panel.focus({preventScroll: true});
  select('#demo').scrollIntoView({block: 'start'});
}
function changeMonth(month) {
  state.month = month;
  Object.assign(state.exams, {year: 2026, month, focus: ''});
  state.project = 0;
  render();
}
let toastTimer;
function toast(message) {
  clearTimeout(toastTimer);
  select('#toast').textContent = message;
  toastTimer = setTimeout(() => select('#toast').textContent = '', 3200);
}
function openDialog(title, body, className = '') {
  dialog.className = className;
  dialog.innerHTML = `<div class="dialog-head"><h2 id="dialog-title">${title}</h2><button aria-label="关闭" data-action="close">${icon('close')}</button></div>${body}`;
  dialog.showModal();
  dialog.scrollTop = 0;
}
function weekly() {
  openDialog('培训周报 · GLM 应用示例', `<article class="paper">
    <p class="muted">原平台通过 API 调用模型。这里用虚构数据说明流程，示例为预先编写，并非实时生成。</p>
    <h4>程序整理的输入</h4><p>进行中：杭州认证班 1 个。已结项：南京认证班 1 个。未来 7 天：上海考试 1 场。南京班尚无成绩。</p>
    <h4>给模型的任务（节选）</h4><p>根据本周数据撰写周报，概括项目进展，回顾考试成绩，列出下周计划和需要关注的风险。</p>
    <h4>周报示例</h4><p>本周杭州班正在授课，南京班已结项，成绩待公布。下周上海有一场考试，建议提前核对报名名单。</p>
    <h4>我会核对什么？</h4><p>核对城市、项目数量和考试安排。培训结项不代表已出成绩，缺少成绩时不能写出通过率。</p>
    </article>`, 'resume');
}

const contractRows = [
  {contract: 'AH25-S02-0018', sales: '陈磊', course: 'CISP', seats: 3, students: {张明: '北京班已开课', 赵阳: '上海班待确认'}},
  {contract: 'AH25-S02-0018', sales: '陈磊', course: 'CISP 续购', seats: 2, students: {李婷: '广州班已缴费'}},
  {contract: 'AH25-T01-0006', sales: '周芳', course: 'CISP-PTE', seats: 2, students: {王建国: '4 月线上班', 刘洋: '5 月线下班'}},
  {contract: 'AH25-T01-0012', sales: '周芳', course: 'CISAW', seats: 5, students: {孙伟: '已完成', 钱磊: '进行中', 吴敏: '待开班'}},
];
const contractExamples = {contract: ['AH25-S02-0018', 'AH25-T01-0006'], student: ['张明', '李婷', '吴敏'], sales: ['周芳', '陈磊']};
const contractType = select('#contract-type');
const contractKey = select('#contract-key');
const contractResults = select('#contract-results');
function contractDetails(row) {
  const progress = Object.entries(row.students).map(([name, status]) => `${name} · ${status}`);
  if (row.seats > progress.length) progress.push(`另 ${row.seats - progress.length} 人待排期`);
  return `<article><strong>${row.contract}</strong><span>${row.course} · ${row.seats} 个名额 · 销售 ${row.sales}</span><p>${progress.join('；')}</p></article>`;
}
function queryContracts() {
  const type = contractType.value;
  const key = contractKey.value.trim().toUpperCase();
  if (!key) {
    contractResults.textContent = '请先输入关键词，或点击上方示例。';
    return;
  }
  const rows = contractRows.filter(row => {
    if (type === 'contract') return row.contract === key;
    if (type === 'sales') return row.sales.includes(key);
    return Object.keys(row.students).some(name => name.includes(key));
  });
  contractResults.innerHTML = rows.length ? `<h3>找到 ${rows.length} 条实施记录</h3>${rows.map(contractDetails).join('')}` : '没有匹配的记录，请试试上方示例。';
}
function setContractType() {
  const examples = contractExamples[contractType.value];
  select('#contract-samples').innerHTML = `点击示例查询${examples.map(value => `<button data-contract="${value}">${value}</button>`).join('')}`;
  contractKey.value = examples[0];
  queryContracts();
}
select('#contract-form').addEventListener('submit', event => {
  event.preventDefault();
  queryContracts();
});
contractType.addEventListener('change', setContractType);
contractKey.addEventListener('input', () => contractResults.replaceChildren());
select('#contract-samples').addEventListener('click', event => {
  if (!event.target.dataset.contract) return;
  contractKey.value = event.target.dataset.contract;
  queryContracts();
});
setContractType();

function resume() {
  const body = profile.pdf ? `<iframe title="个人简历 PDF" src="resume.pdf"></iframe><a class="button primary" href="resume.pdf" target="_blank" rel="noopener">单独打开 PDF ${icon('external')}</a>` : `
    <article class="cv"><div class="eyebrow">AI BUILDER · RESUME</div>
      <h2>${escapeHTML(profile.name || profile.role)}</h2>
      ${profile.name ? `<h3>${escapeHTML(profile.role)}</h3>` : ''}
      ${profile.email ? `<a href="mailto:${escapeHTML(profile.email)}">${escapeHTML(profile.email)}</a>` : ''}
      <p>${escapeHTML(profile.summary)}</p>
      ${profile.sections.map(section => `<h3>${escapeHTML(section.title)}</h3><ul>${section.items.map(item => `<li>${escapeHTML(item)}</li>`).join('')}</ul>`).join('')}
    </article><button class="primary" data-action="print">打印简历 / 保存 PDF</button>`;
  openDialog(profile.pdf ? '个人简历' : '个人简历 · 公开版', body, 'resume');
}
async function copyText() {
  const content = select('#printable');
  try {
    await navigator.clipboard.writeText(content.innerText);
    toast('已复制正文');
  } catch {
    const range = document.createRange();
    range.selectNodeContents(content);
    window.getSelection().removeAllRanges();
    window.getSelection().addRange(range);
    toast('浏览器未授权复制，已选中正文，请手动复制');
  }
}
function filterProjects() {
  select('#rows').innerHTML = projectRows(select('#search').value, select('#status').value);
}
const actions = {
  resume, weekly, enlarge, match, confirm: confirmScores, new: newProject, copy: copyText,
  schedule: () => showView('calendar'), registrations: () => showView('monthly'),
  importRoster: examDesk.openImport, exportMonth: examDesk.exportMonth, template: examDesk.template,
  close: () => dialog.close(), print: () => window.print(),
  compare: () => showView('award'), report: () => showView('file'), projects: () => showView('folder'),
  example: () => { Object.assign(cohort(), {names: sampleList, preview: null}); render(); },
  reset: () => openDialog('重置演示？', '<p>将清除新增项目、导入的考试名单和成绩，恢复全部模拟数据。</p><div class="actions"><button data-action="close">取消</button><button class="primary" data-action="restore">确认重置</button></div>'),
  restore: () => { state = freshState(); dialog.close(); showView(state.view); toast('已恢复初始数据'); },
};
document.addEventListener('click', event => {
  if (event.target === dialog) {
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  }
  const button = event.target.closest('button');
  if (!button) return;
  const data = button.dataset;
  if (data.examView) examDesk.openSession(data.examView);
  if (data.examExport) examDesk.exportSession(data.examExport);
  if (data.screen) {
    displayScreen(Number(data.screen));
    select(`[data-screen="${data.screen}"]`).focus({preventScroll: true});
  }
  if (data.action) actions[data.action]();
  if (data.tab) showView(data.tab);
  if (data.metric) {
    state.metric = Number(data.metric);
    render();
    select(`[data-metric="${state.metric}"]`).focus({preventScroll: true});
    if (window.innerWidth < 700) select('.trend').scrollIntoView({block: 'nearest'});
  }
  if (data.month) changeMonth(Number(data.month));
  if (data.status) {
    showView('folder');
    select('#status').value = data.status;
    filterProjects();
  }
  if (data.notice) {
    state.project = Number(data.notice);
    showView('send');
  }
});
document.addEventListener('change', ({target}) => {
  if (target.dataset.examFilter) examDesk.changeFilter(target.dataset.examFilter, target.value);
  if (target.id === 'month') changeMonth(Number(target.value));
  if (target.id === 'project') { state.project = Number(target.value); render(); }
  if (target.id === 'status') filterProjects();
});
document.addEventListener('input', ({target}) => {
  if (target.id === 'search') filterProjects();
  if (target.id === 'pass-list') {
    cohort().names = target.value;
    cohort().preview = null;
    select('#analysis').replaceChildren();
  }
});
dialog.addEventListener('close', () => {
  if (!dialog.open) dialog.replaceChildren();
});
dialog.addEventListener('submit', event => {
  event.preventDefault();
  const fields = Object.fromEntries(new FormData(event.target));
  current().unshift({title: fields.title.trim(), location: fields.location.trim(), day: Number(fields.day),
    students: Number(fields.students), status: 2, income: 0, passed: 0, exams: 0});
  state.project = 0;
  dialog.close();
  showView('folder');
  toast('项目已创建，概览和月报已更新');
});
function updateNavigation() {
  const nearEnd = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
  const active = nearEnd ? '#platform' : ['#platform', '#contracts', '#process', '#demo'].find(id => select(id).getBoundingClientRect().top < 140);
  for (const link of document.querySelectorAll('nav a')) {
    if (link.hash === active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
document.querySelectorAll('[data-icon]').forEach(element => element.outerHTML = icon(element.dataset.icon));
window.addEventListener('scroll', updateNavigation, {passive: true});
function openExamLink() {
  if (location.hash === '#calendar' || location.hash === '#monthly') showView(location.hash.slice(1));
}
window.addEventListener('hashchange', openExamLink);
displayScreen(0);
render();
openExamLink();
updateNavigation();
