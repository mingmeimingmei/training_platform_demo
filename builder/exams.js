const examDesk = (() => {
  const cities = ['杭州', '南京', '上海', '北京'];
  const columns = ['考试日期', '城市', '姓名', '单位名称', '认证方向', '考试状态', '考试结果', '持有证书'];
  const pad = number => String(number).padStart(2, '0');
  const create = () => ({year: 2026, month: 6, city: '', focus: '', records: new Map()});
  const period = () => `${state.exams.year}-${pad(state.exams.month)}`;
  const label = () => `${state.exams.year}年${state.exams.month}月`;
  const dateLabel = date => `${Number(date.slice(5, 7))} 月 ${Number(date.slice(8))} 日`;
  const keyOf = person => JSON.stringify([person.name, person.company]);

  function sampleSessions() {
    const names = [roster, ['方知', '林帆', '何夕', '路远'], ['许夏', '韩青', '文珂'], ['唐澄', '顾安'], []];
    return [8, 15, 21, 25, 28].map((day, index) => {
      const city = cities[index % cities.length];
      const date = `${period()}-${pad(day)}`;
      const people = new Map();
      names[index].forEach((name, position) => {
        const person = {name, company: `示例单位 ${position % 3 + 1}`, cert: position % 2 ? 'CISE' : 'CISO',
          status: position % 5 ? '初考' : position ? '补考1次' : '补考3次', result: '', holds: '否'};
        people.set(keyOf(person), person);
      });
      return {city, date, deadline: `${period()}-${pad(day - 5)}`, mode: index % 2 ? '笔试' : '机考',
        venue: `${city}示例考场 ${index + 1}`, people};
    });
  }

  function sessions() {
    const {records, year, month} = state.exams;
    if (!records.has(period())) records.set(period(), sampleSessions());
    const exams = records.get(period());
    if (year === 2026 && month <= 6) {
      for (const name of state.classes[month - 1].passed) {
        const company = `示例单位 ${roster.indexOf(name) % 3 + 1}`;
        const person = exams[0].people.get(keyOf({name, company}));
        if (person && !person.result) person.result = '通过';
      }
    }
    return exams;
  }
  const filtered = () => sessions().filter(exam => !state.exams.city || exam.city === state.exams.city);
  const findSession = date => sessions().find(exam => exam.date === date);

  function changeFilter(field, value) {
    state.exams[field] = field === 'city' ? value : Number(value);
    state.exams.focus = '';
    if (state.exams.year === 2026 && state.exams.month <= 6) {
      state.month = state.exams.month;
      state.project = 0;
    }
    render();
  }
  function openSession(date) {
    state.exams.focus = date;
    state.exams.city = findSession(date).city;
    showView('monthly');
    select(`[data-session="${date}"]`).scrollIntoView({block: 'nearest'});
  }
  function filterSelect(field, title, values, suffix = '') {
    return `<select data-exam-filter="${field}" aria-label="${title}">${values.map(value =>
      `<option value="${value}" ${value === state.exams[field] ? 'selected' : ''}>${value || '全部城市'}${suffix}</option>`).join('')}</select>`;
  }
  function header(isMonthly) {
    const secondary = isMonthly ? `<button data-action="exportMonth">${icon('down')}导出本月名单</button>`
      : `<button data-action="registrations">${icon('monthly')}月度报表</button>`;
    return `<div class="panel-head exam-head"><h2>${isMonthly ? '月度考试报表' : '考试日程'}<small>模拟数据</small></h2>
      <div class="actions">${secondary}<button class="primary" data-action="importRoster">${icon('upload')}导入考试报名</button></div></div>
      <div class="exam-filters">${filterSelect('year', '考试年份', [2026, 2027], ' 年')}
        ${filterSelect('month', '考试月份', Array.from({length: 12}, (_, index) => index + 1), ' 月')}
        ${filterSelect('city', '考试城市', ['', ...cities])}
        <button class="text-action" data-action="template">${icon('down')}下载报名模板</button>
      </div>`;
  }
  function calendar() {
    return `${header(false)}<p class="muted exam-help">${label()} · 共 ${filtered().length} 场。以下为虚构排期，点击「查看名单」可查阅或下载单场报名表。</p>
      <div class="schedule-grid">${filtered().map(exam => `<section class="exam-slot">
        <div class="exam-date"><b>${dateLabel(exam.date)}</b><span>${exam.city}</span></div>
        <div><b>CISP · ${exam.mode}</b><p>${exam.venue}</p></div>
        <div><b>${dateLabel(exam.deadline)}</b><p>报名截止</p></div>
        <div><b>${exam.people.size} 人</b><p>已报名</p></div>
        <button data-exam-view="${exam.date}">查看名单 ${icon('right')}</button></section>`).join('')}</div>`;
  }
  function group(exam, expanded) {
    const rows = [...exam.people.values()].map(person => `<tr>${[person.name, person.company, person.cert, person.status, person.result || '待公布', person.holds].map(value => `<td>${escapeHTML(value)}</td>`).join('')}</tr>`);
    return `<section class="exam-group" data-session="${exam.date}">
      <details ${expanded ? 'open' : ''}><summary>${exam.city} · ${dateLabel(exam.date)} <span>${rows.length} 人</span></summary>
        ${rows.length ? `<div class="exam-list"><table><thead><tr><th>姓名</th><th>单位</th><th>认证方向</th><th>考试状态</th><th>考试结果</th><th>持有证书</th></tr></thead><tbody>${rows.join('')}</tbody></table></div>` : '<p class="muted">本场暂无报名记录，可导入报名名单。</p>'}
      </details><button class="text-action" data-exam-export="${exam.date}" ${rows.length ? '' : 'disabled'}>${icon('down')}导出本场</button></section>`;
  }
  function monthly() {
    const exams = filtered();
    const people = exams.flatMap(exam => [...exam.people.values()]);
    const first = people.filter(person => person.status === '初考').length;
    const retakes = people.filter(person => /补考[12]次/.test(person.status)).length;
    const stats = [[exams.length, '考试场次'], [people.length, '报名人次'], [first, '初考'], [retakes, '补考 1–2 次'], [people.length - first - retakes, '补考 3–5 次']];
    return `${header(true)}<div class="exam-stats">${stats.map(([count, text]) => `<div><b>${count}</b>${text}</div>`).join('')}</div>
      <p class="muted exam-help">${label()} · ${state.exams.city || '全部城市'} · 点击场次展开名单。导出范围与年月、城市筛选一致。<span class="scroll-hint">左右滑动查看完整表格。</span></p>
      ${exams.map((exam, index) => group(exam, state.exams.focus ? state.exams.focus === exam.date : index === 0)).join('')}`;
  }

  function workbook(rows) {
    const sheet = XLSX.utils.aoa_to_sheet([columns, ...rows]);
    sheet['!cols'] = [16, 12, 16, 28, 14, 16, 14, 14].map(wch => ({wch}));
    sheet['!autofilter'] = {ref: sheet['!ref']};
    const book = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(book, sheet, '考试报名');
    return XLSX.write(book, {type: 'array', bookType: 'xlsx', compression: true});
  }
  function download(rows, name) {
    const blob = new Blob([workbook(rows)], {type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${name}.xlsx`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  }
  function exportPeople(exams, name) {
    const rows = exams.flatMap(exam => [...exam.people.values()].map(person =>
      [exam.date, exam.city, person.name, person.company, person.cert, person.status, person.result, person.holds]));
    if (!rows.length) return toast('当前范围内没有可导出的报名记录');
    download(rows, name);
  }
  function exportMonth() {
    exportPeople(filtered(), `月度考试名单_${label()}_${state.exams.city || '全部城市'}`);
  }
  function exportSession(date) {
    const exam = findSession(date);
    exportPeople([exam], `考试名单_${date}_${exam.city}`);
  }
  function sampleRows(exams) {
    return ['叶星', '温澜', '周川'].map((name, index) => {
      const exam = exams[index % exams.length];
      return [exam.date, exam.city, name, '示例单位甲', index === 1 ? 'CISO' : 'CISE', ['初考', '补考1次', '补考3次'][index], '', '否'];
    });
  }
  function template() {
    download(sampleRows(filtered()), `报名模板_${label()}_含虚构示例`);
  }

  function normalizeDate(value) {
    if (!value) return '';
    if (value instanceof Date) return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`;
    const match = String(value).trim().match(/^(\d{4})[-/.年](\d{1,2})[-/.月](\d{1,2})日?$/);
    if (!match) throw new Error('日期应为 YYYY-MM-DD');
    return `${match[1]}-${pad(match[2])}-${pad(match[3])}`;
  }
  async function readFile(file) {
    if (!/\.(xlsx|xls|csv)$/i.test(file.name)) throw new Error('请选择 .xlsx、.xls 或 .csv 文件');
    const bytes = await file.arrayBuffer();
    const csv = /\.csv$/i.test(file.name);
    let source = bytes;
    if (csv) {
      try { source = new TextDecoder('utf-8', {fatal: true}).decode(bytes); }
      catch { source = new TextDecoder('gb18030').decode(bytes); }
    }
    const book = XLSX.read(source, {type: csv ? 'string' : 'array', raw: true, cellDates: true, sheets: 0, sheetRows: 512, cellHTML: false});
    const sheet = book.Sheets[book.SheetNames[0]];
    if (!sheet?.['!ref']) throw new Error('工作表为空');
    const extent = XLSX.utils.decode_range(sheet['!fullref'] || sheet['!ref']);
    if (extent.e.r >= 511 || extent.e.c >= 50) throw new Error('请将工作表精简至 500 条报名数据、50 列以内');
    const rows = XLSX.utils.sheet_to_json(sheet, {header: 1, raw: true, defval: '', blankrows: true});
    const header = rows.slice(0, 10).findIndex(row => row.some(cell => String(cell).trim() === '姓名'));
    if (header < 0) throw new Error('前 10 行找不到「姓名」表头，请使用报名模板');
    const titles = rows[header].map(value => String(value).replace(/\s/g, ''));
    if (titles.some(title => /身份证|军官证|证件号|手机|电话|联系方式|邮箱/.test(title))) throw new Error('请移除证件和联系方式等敏感列，只上传虚构数据');
    return rows.slice(header + 1).flatMap((row, index) => {
      if (!row.some(value => String(value).trim()) || /^(总计|合计)[：:]/.test(String(row[0]))) return [];
      const field = (...aliases) => row[titles.findIndex(title => aliases.includes(title))] ?? '';
      return [{source: `${file.name} · 第 ${header + index + 2} 行`, city: field('城市', '考试城市'), date: field('考试日期', '日期'),
        name: field('姓名'), company: field('单位名称', '单位'), cert: field('认证方向', '培训种类'),
        status: field('考试状态', '初补考'), result: field('考试结果'), holds: field('持有证书', '是否持有证书')}];
    });
  }
  function checkRow(row, target, seen) {
    const clean = value => String(value).trim();
    const city = clean(row.city).replace(/市$/, '');
    const date = normalizeDate(row.date);
    const name = clean(row.name);
    const company = clean(row.company);
    if (!name || !company) throw new Error('姓名和单位不能为空');
    if (name.length > 30 || company.length > 80 || /\d{11}|@/.test(name + company)) throw new Error('请检查姓名和单位，勿填写个人联系方式');
    if (!city && !target) throw new Error('缺少城市，请指定场次');
    const matches = filtered().filter(exam => (!target || exam.date === target) && (!city || city === exam.city) && (!date || date === exam.date));
    if (matches.length > 1) throw new Error('该城市有多个场次，请填写考试日期或指定场次');
    if (!matches.length) throw new Error('日期或城市与当前筛选的日程不符');
    const exam = matches[0];
    const key = keyOf({name, company});
    const existing = exam.people.get(key);
    const person = {name, company, cert: clean(row.cert).toUpperCase() || existing?.cert || 'CISE',
      status: clean(row.status) || existing?.status || '初考', result: clean(row.result) || existing?.result || '',
      holds: clean(row.holds) || existing?.holds || '否'};
    if (!['CISE', 'CISO'].includes(person.cert)) throw new Error('认证方向应为 CISE 或 CISO');
    if (!/^(初考|补考[1-5]次)$/.test(person.status)) throw new Error('考试状态应为初考或补考1次至补考5次');
    if (!['', '通过', '未通过', '缺考', '待公布'].includes(person.result)) throw new Error('考试结果应为通过、未通过、缺考、待公布或留空');
    if (!['是', '否'].includes(person.holds)) throw new Error('持有证书应填是或否');
    const batchKey = exam.date + key;
    const changes = existing ? ['cert', 'status', 'result', 'holds'].filter(field => existing[field] !== person[field]) : [];
    const action = seen.has(batchKey) ? '重复跳过' : !existing ? '新增' : changes.length ? '更新' : '无变化';
    seen.add(batchKey);
    const note = changes.length && action === '更新' ? changes.map(field => `${existing[field] || '空'} → ${person[field]}`).join('，') : `${person.cert} · ${person.status}`;
    return {exam, person, action, note, key};
  }
  function preview(rows, target) {
    const seen = new Set();
    const checked = rows.map(row => {
      try { return {...checkRow(row, target, seen), source: row.source}; }
      catch (error) { return {source: row.source, action: '不导入', note: error.message}; }
    });
    const accepted = checked.filter(item => item.action === '新增' || item.action === '更新');
    const added = accepted.filter(item => item.action === '新增').length;
    select('#exam-preview').innerHTML = `<h3>导入预览</h3><p>新增 ${added} 人 · 更新 ${accepted.length - added} 人 · 跳过 ${rows.length - accepted.length} 条</p>
      <div class="exam-list"><table><thead><tr><th>来源</th><th>姓名</th><th>场次</th><th>处理</th><th>说明</th></tr></thead><tbody>${checked.map(item => `<tr>
        <td>${escapeHTML(item.source)}</td><td>${escapeHTML(item.person?.name || '—')}</td><td>${item.exam ? `${item.exam.city} ${item.exam.date}` : '—'}</td>
        <td class="${item.action === '不导入' ? 'exam-error' : ''}">${item.action}</td><td>${escapeHTML(item.note)}</td></tr>`).join('')}</tbody></table></div>
      <div class="actions"><button data-action="close">取消</button><button id="confirm-import" class="primary" ${accepted.length ? '' : 'disabled'}>确认导入 ${accepted.length} 人</button></div>`;
    select('#confirm-import').onclick = () => {
      for (const item of accepted) item.exam.people.set(item.key, item.person);
      state.exams.focus = accepted[0].exam.date;
      dialog.close();
      showView('monthly');
      toast(`报名名单已更新：新增 ${added} 人，更新 ${accepted.length - added} 人`);
    };
  }
  function openImport() {
    const exams = filtered();
    openDialog('导入考试报名', `<p class="muted">${label()} · ${state.exams.city || '全部城市'}。仅在本机读取虚构数据，刷新即清空。请勿上传真实学员资料。</p>
      <div class="import-controls"><label>考试日程<select id="import-session"><option value="">按城市和考试日期自动匹配</option>${exams.map(exam => `<option value="${exam.date}">${exam.date} · ${exam.city} CISP</option>`).join('')}</select></label>
      <label>选择报名文件<input id="exam-files" type="file" accept=".xlsx,.xls,.csv" multiple></label></div>
      <p class="muted">支持 XLSX、XLS、CSV，每个文件取第一张表，最多 5 个文件、合计 3 MB / 500 条。以同场次的姓名和单位识别已有记录，重复行保留首条。</p>
      <div class="actions"><button data-action="template">下载报名模板</button><button id="sample-import" class="primary">直接试用示例</button></div>
      <div id="exam-preview" aria-live="polite"></div>`, 'resume exam-import');
    const input = select('#exam-files');
    const target = select('#import-session');
    const output = select('#exam-preview');
    let rows = [];
    let version = 0;
    async function load(files) {
      const currentVersion = ++version;
      rows = [];
      output.textContent = '正在本地读取名单…';
      try {
        if (!files.length) { output.textContent = ''; return; }
        if (files.length > 5 || files.reduce((size, file) => size + file.size, 0) > 3 * 1024 * 1024) throw new Error('请选择 5 个以内、合计不超过 3 MB 的文件');
        const batch = (await Promise.all(files.map(readFile))).flat();
        if (currentVersion !== version || !output.isConnected || !dialog.open) return;
        if (!batch.length || batch.length > 500) throw new Error('请提供 1 至 500 条报名记录');
        rows = batch;
        preview(rows, target.value);
      } catch (error) {
        if (currentVersion === version) output.textContent = `无法导入：${error.message.slice(0, 150)}`;
      }
    }
    input.onchange = () => load([...input.files]);
    target.onchange = () => { if (rows.length) preview(rows, target.value); };
    select('#sample-import').onclick = () => {
      input.value = '';
      const sample = sampleRows(target.value ? [findSession(target.value)] : exams);
      load([new File([workbook(sample)], '虚构示例.xlsx')]);
    };
  }
  return {create, calendar, monthly, changeFilter, openSession, openImport, template, exportMonth, exportSession};
})();
