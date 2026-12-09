/* ===== Thi thực hành: toàn màn hình, tự nộp khi rời bài thi, admin chấm tay ===== */

/* Đồng hồ theo giờ máy chủ Firebase (chống chỉnh giờ máy) */
let CLOCK_OFF = 0, _clk = null;
function syncClock() {
  return _clk || (_clk = (async () => {
    try {
      const t0 = Date.now();
      const r = await fetch(`${FB}/${ROOT}/_clock/${keyOf((S.user && S.user.id) || 'guest')}.json`, {method: 'PUT', body: JSON.stringify({'.sv': 'timestamp'})});
      const v = await r.json(), t1 = Date.now();
      if (typeof v === 'number') CLOCK_OFF = v - (t0 + t1) / 2;
    } catch (e) { _clk = null; }
  })());
}
const nowMs = () => Date.now() + CLOCK_OFF;
const dtVN = ms => new Date(ms).toLocaleString('vi-VN', {hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric'});
const hms = ms => { ms = Math.max(0, ms); const s = Math.floor(ms / 1000); return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map(x => String(x).padStart(2, '0')).join(':'); };
const toLocalInput = ms => { const d = new Date(ms - new Date(ms).getTimezoneOffset() * 60000); return d.toISOString().slice(0, 16); };
const examFor = (ex, cls) => !ex.cls || ex.cls === 'all' || ex.cls === cls;
const examState = ex => { const t = nowMs(); return t < ex.start ? 'soon' : t > ex.end ? 'over' : 'open'; };
const subLabel = s => !s ? '<span class="muted">Chưa thi</span>' : s.status === 'doing' ? '<span class="st-phep">Đang làm bài</span>'
  : `<span class="st-co">Đã nộp</span>${s.auto ? ` <span class="tag" style="color:var(--bad)">Tự nộp: ${esc(s.reason || '')}</span>` : ''}`;

/* Console chạy C tương tác: chương trình dừng ở scanf chờ người dùng gõ rồi Enter */
function makeConsole(root, getCode) {
  const out = $('.con-out', root), inp = $('.con-in', root);
  let lines = [], shown = 0, tr = '', running = false;
  const render = () => { out.innerHTML = esc(tr) + (running ? '<span class="con-cur">█</span>' : ''); out.scrollTop = out.scrollHeight; };
  function step() {
    const r = CInterp.run(getCode(), lines.map(l => l + '\n').join(''), {interactive: true});
    tr += r.out.slice(shown); shown = r.out.length;
    if (r.needInput) { running = true; inp.disabled = false; inp.focus(); }
    else {
      running = false; inp.disabled = true;
      tr += r.err ? `\n⛔ ${r.line ? 'Dòng ' + r.line + ': ' : ''}${r.err}\n` : `\n──── Chương trình kết thúc (return ${r.exit}) ────\n`;
    }
    render();
  }
  inp.addEventListener('keydown', e => { if (e.key === 'Enter' && running) { e.preventDefault(); const v = inp.value; inp.value = ''; lines.push(v); tr += v + '\n'; step(); } });
  out.addEventListener('click', () => { if (running) inp.focus(); });
  return {
    start() { lines = []; shown = 0; tr = ''; step(); },
    stop() { if (running) { running = false; inp.disabled = true; tr += '\n──── Đã dừng ────\n'; render(); } },
    clear() { tr = ''; render(); }
  };
}
const consoleHTML = () => `<div class="ex-con"><div class="con-head"><span>▣ CONSOLE</span><span class="muted">Gõ dữ liệu khi chương trình chờ nhập rồi nhấn Enter</span></div><pre class="con-out">Nhấn ▶ Chạy (F9) để chạy chương trình…</pre><div class="con-line"><b>&gt;</b><input class="con-in" disabled placeholder="Nhập dữ liệu rồi Enter" autocomplete="off" spellcheck="false"></div></div>`;

/* ---------- Danh sách bài thi ---------- */
route('exams', ['student', 'admin'], async () => {
  await syncClock();
  const [exDb, subs] = await Promise.all([DB.list('exams'), DB.list('examSubs')]);
  let exams = Object.entries(exDb).map(([id, v]) => ({id, ...v})).sort((a, b) => b.start - a.start);
  if (isStudent()) exams = exams.filter(e => examFor(e, curCls()));
  const stTag = e => ({soon: '<span class="tag">⏳ Chưa mở</span>', open: '<span class="tag" style="color:var(--ok)">● Đang mở</span>', over: '<span class="tag">Đã kết thúc</span>'})[examState(e)];
  $('#app').innerHTML = `<div class="row"><h2>🖥 Thi thực hành</h2><span class="sp"></span>${isAdmin() ? '<button class="btn pri" id="add">➕ Tạo bài thi</button>' : ''}</div>
  <p class="muted">Bài thi bắt buộc làm ở chế độ <b>toàn màn hình</b>. Thoát toàn màn hình, chuyển tab hay chuyển sang ứng dụng khác thì bài sẽ <b>tự động nộp</b>.</p>
  <div class="grid">${exams.map(e => { const s = (subs[e.id] || {})[S.user.id]; const n = Object.values(subs[e.id] || {}).filter(x => x.status === 'submitted').length;
    return `<div class="card" style="margin:0">${stTag(e)} <span class="tag">${e.cls && e.cls !== 'all' ? 'Lớp ' + clsName(e.cls) : 'Tất cả lớp'}</span>
    <h3 style="margin:8px 0">${esc(e.title)}</h3><p class="muted" style="margin:0;font-size:13.5px">Mở: ${dtVN(e.start)}<br>Đóng: ${dtVN(e.end)}</p>
    ${isStudent() ? `<p style="margin:8px 0">${subLabel(s)}${s && s.score != null ? ` · Điểm: <b>${s.score}</b>` : ''}</p>` : `<p style="margin:8px 0" class="muted">Đã nộp: <b>${n}</b> bài</p>`}
    <div class="row">${isStudent() ? `<a class="btn pri sm" href="#/exam/${e.id}">${s && s.status === 'submitted' ? 'Xem bài' : 'Vào thi'}</a>` : `<a class="btn pri sm" href="#/examsub/${e.id}">📋 Bài nộp & chấm</a><a class="btn sm" href="#/exam/${e.id}">👁 Thử</a><button class="btn sm" data-ee="${e.id}">✏️ Sửa</button><button class="btn sm bad" data-ed="${e.id}">🗑</button>`}</div></div>`; }).join('') || '<p class="muted">Chưa có bài thi nào.</p>'}</div>`;
  if (!isAdmin()) return;
  const form = (ex) => {
    const t0 = nowMs(), e = ex || {title: '', cls: curCls(), start: t0 + 3600e3, end: t0 + 3600e3 * 2.5, desc: '', starter: '#include <stdio.h>\n\nint main() {\n    \n    return 0;\n}\n'};
    const m = modal(`<h3>${ex ? 'Sửa' : 'Tạo'} bài thi thực hành</h3><label>Tiêu đề</label><input id="x_t" value="${esc(e.title)}" placeholder="VD: Thi thực hành cuối môn – Đề 1">
      <label>Lớp được thi</label><select id="x_c"><option value="all">Tất cả lớp</option>${CLASSES.map(c => `<option value="${c.id}" ${e.cls === c.id ? 'selected' : ''}>Lớp ${c.name}</option>`).join('')}</select>
      <div class="row"><div class="sp"><label>Bắt đầu</label><input type="datetime-local" id="x_s" value="${toLocalInput(e.start)}"></div><div class="sp"><label>Kết thúc (hết giờ tự nộp)</label><input type="datetime-local" id="x_e" value="${toLocalInput(e.end)}"></div></div>
      <label>Đề bài (hỗ trợ # tiêu đề, **đậm**, \`code\`, - gạch đầu dòng, \`\`\` khối code \`\`\`)</label><textarea id="x_d" rows="10" style="font-family:var(--mono)">${esc(e.desc)}</textarea>
      <label>Code khởi tạo cho sinh viên</label><textarea id="x_k" rows="6" style="font-family:var(--mono)">${esc(e.starter || '')}</textarea>
      <p class="muted" style="font-size:12.5px">Bài thi không có testcase: giảng viên đọc code và chấm điểm trong mục "Bài nộp & chấm".</p>
      <div class="row" style="justify-content:flex-end"><button class="btn" id="c">Hủy</button><button class="btn pri" id="s">Lưu</button></div>`);
    m.firstElementChild.style.width = 'min(820px,100%)';
    if (ex) $('#x_c', m).value = ex.cls || 'all';
    $('#c', m).onclick = m.close;
    $('#s', m).onclick = async () => {
      const rec = {title: $('#x_t', m).value.trim(), cls: $('#x_c', m).value, start: new Date($('#x_s', m).value).getTime(), end: new Date($('#x_e', m).value).getTime(), desc: $('#x_d', m).value, starter: $('#x_k', m).value, ts: Date.now()};
      if (!rec.title) return toast('Nhập tiêu đề'); if (!(rec.end > rec.start)) return toast('Giờ kết thúc phải sau giờ bắt đầu'); if (!rec.desc.trim()) return toast('Nhập đề bài');
      await DB.set('exams/' + (ex ? ex.id : 'x' + Date.now()), rec); m.close(); toast('Đã lưu bài thi'); router();
    };
  };
  $('#add').onclick = () => form();
  $$('[data-ee]').forEach(b => b.onclick = () => form(exams.find(e => e.id === b.dataset.ee)));
  $$('[data-ed]').forEach(b => b.onclick = async () => { if (await ask('Xóa bài thi này cùng toàn bộ bài nộp? Không thể hoàn tác.', 'Xóa')) { await Promise.all([DB.del('exams/' + b.dataset.ed), DB.del('examSubs/' + b.dataset.ed)]); router(); } });
});

/* ---------- Làm bài thi ---------- */
route('exam', ['student', 'admin'], async id => {
  await syncClock();
  const ex = await DB.get('exams/' + id); if (!ex) throw new Error('Không có bài thi này');
  if (isStudent() && !examFor(ex, curCls())) throw new Error('Bài thi này không dành cho lớp của bạn.');
  const uid = S.user.id, path = `examSubs/${id}/${uid}`;
  let sub = await DB.get(path);
  const app = $('#app');
  if (sub && sub.status === 'submitted') {
    app.innerHTML = `<a href="#/exams">← Danh sách bài thi</a><div class="card" style="margin-top:10px"><h2>${esc(ex.title)}</h2>
      <p>${subLabel(sub)} lúc ${dtVN(sub.submittedAt)}</p>${sub.score != null ? `<div class="note tip"><b>Điểm: ${sub.score}</b>${sub.comment ? '<br>Nhận xét: ' + esc(sub.comment) : ''}</div>` : '<p class="muted">Giảng viên chưa chấm bài.</p>'}
      <h3>Code đã nộp</h3><pre><code>${hl(sub.code || '')}</code></pre></div>`;
    return;
  }
  const canFs = !!document.documentElement.requestFullscreen;
  const drawGate = () => {
    const st = examState(ex);
    app.innerHTML = `<a href="#/exams">← Danh sách bài thi</a><div class="card" style="margin-top:10px;max-width:760px">
      <h2>${esc(ex.title)}</h2><p>Thời gian: <b>${dtVN(ex.start)}</b> → <b>${dtVN(ex.end)}</b></p>
      <div class="note warn"><b>Quy định phòng thi:</b><ul style="margin:6px 0 0;padding-left:20px">
        <li>Bài thi chỉ mở ở chế độ <b>toàn màn hình</b>.</li>
        <li>Nhấn <b>Esc</b>/thoát toàn màn hình, <b>chuyển tab</b>, bấm sang <b>ứng dụng khác</b> (Alt+Tab, Windows…) ⇒ bài bị <b>tự động nộp</b> ngay và không vào lại được.</li>
        <li>Hết giờ hệ thống tự nộp bài. Code được tự lưu mỗi vài giây.</li>
        <li>Bài thi không có testcase: giảng viên đọc code và chấm điểm.</li></ul></div>
      ${sub && sub.status === 'doing' ? '<div class="note">Bạn đang có bài làm dở – vào lại sẽ tiếp tục từ code đã lưu.</div>' : ''}
      ${!canFs ? '<div class="note warn">Trình duyệt này không hỗ trợ toàn màn hình. Hãy dùng máy tính với Chrome/Edge/Firefox.</div>' : ''}
      <div class="row" style="margin-top:12px"><button class="btn pri" id="go" ${st !== 'open' || !canFs ? 'disabled' : ''}>⛶ Vào thi (toàn màn hình)</button>
      <span id="gateMsg" class="muted">${st === 'soon' ? 'Bài thi mở sau ' + hms(ex.start - nowMs()) : st === 'over' ? 'Bài thi đã kết thúc.' : ''}</span></div></div>`;
    const go = $('#go'); if (go) go.onclick = enter;
  };
  drawGate();
  const gateTimer = setInterval(() => { if (!$('#gateMsg')) return clearInterval(gateTimer); const st = examState(ex); if (st === 'soon') $('#gateMsg').textContent = 'Bài thi mở sau ' + hms(ex.start - nowMs()); else { clearInterval(gateTimer); drawGate(); } }, 1000);

  async function enter() {
    try { await document.documentElement.requestFullscreen({navigationUI: 'hide'}); } catch (e) { return toast('Không bật được toàn màn hình. Hãy cho phép trình duyệt chuyển toàn màn hình.'); }
    clearInterval(gateTimer);
    sub = await DB.get(path);
    if (sub && sub.status === 'submitted') { document.exitFullscreen && document.exitFullscreen().catch(() => {}); return router(); }
    const startCode = (sub && sub.code) || ex.starter || '';
    await DB.patch(path, {status: 'doing', name: S.user.name || '', cls: S.user.cls || '', code: startCode, startedAt: (sub && sub.startedAt) || nowMs(), enters: ((sub && sub.enters) || 0) + 1});
    mount(startCode);
  }

  function mount(code) {
    const R = document.createElement('div'); R.id = 'examRoot'; document.body.appendChild(R);
    R.innerHTML = `<div class="exam"><header class="ex-top"><div><b>${esc(ex.title)}</b><small>${esc(S.user.name || uid)} · ${esc(uid)}</small></div><span class="sp"></span>
      <span class="ex-save muted" id="exSave">Chưa lưu</span><div class="ex-clock" id="exClock">--:--:--</div><button class="btn pri" id="exSubmit">📤 Nộp bài</button></header>
      <div class="ex-body"><section class="ex-de"><div class="ex-de-h">📄 ĐỀ BÀI</div><div class="ex-de-c lessonbody">${md(ex.desc)}</div></section>
      <section class="ex-code"><div class="tool ex-tool"><button class="btn ok sm" id="exRun">▶ Chạy (F9)</button><button class="btn sm" id="exStop">■ Dừng</button><button class="btn sm" id="exClr">🧹 Xóa console</button><span class="sp"></span><span class="muted" style="font-size:12px">main.c</span></div>
      ${editorHTML('exEd')}${consoleHTML()}</section></div></div>`;
    let done = false, armed = false, dirty = false, saving = false;
    const ed = initEditor($('#exEd', R), code, () => { dirty = true; $('#exSave').textContent = 'Đang sửa…'; });
    const con = makeConsole($('.ex-con', R), () => ed.get());
    $('#exRun').onclick = () => con.start(); $('#exStop').onclick = () => con.stop(); $('#exClr').onclick = () => con.clear();
    const save = async () => { if (!dirty || saving || done) return; saving = true; dirty = false; try { await DB.patch(path, {code: ed.get(), savedAt: nowMs()}); $('#exSave').textContent = 'Đã lưu ' + new Date().toLocaleTimeString('vi-VN'); } catch (e) { dirty = true; $('#exSave').textContent = '⚠ Lỗi lưu – đang thử lại'; } saving = false; };
    const saveTimer = setInterval(save, 4000);
    async function submit(auto, reason) {
      if (done) return; done = true;
      clearInterval(saveTimer); clearInterval(clock);
      document.removeEventListener('fullscreenchange', onFs); document.removeEventListener('visibilitychange', onVis); window.removeEventListener('blur', onBlur); window.removeEventListener('pagehide', onHide); document.removeEventListener('keydown', onKey, true);
      const rec = {code: ed.get(), status: 'submitted', submittedAt: nowMs(), auto: !!auto, reason: reason || ''};
      R.innerHTML = `<div class="ex-done"><div class="card center" style="max-width:560px"><h2>${auto ? '⚠ Bài đã được tự động nộp' : '✅ Đã nộp bài'}</h2>${auto ? `<p>Lý do: <b>${esc(reason)}</b></p>` : ''}<p id="doneMsg" class="muted">Đang gửi bài lên hệ thống…</p><a class="btn pri" href="#/exams" id="doneBack">Về danh sách bài thi</a></div></div>`;
      for (let i = 0; i < 5; i++) { try { await DB.patch(path, rec); $('#doneMsg').textContent = 'Bài làm đã được lưu lúc ' + new Date().toLocaleTimeString('vi-VN') + '.'; break; } catch (e) { $('#doneMsg').textContent = 'Lỗi mạng, đang gửi lại… (' + (i + 1) + ')'; await sleep(1500); } }
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      $('#doneBack').onclick = () => { R.remove(); };
    }
    const violate = reason => { if (armed && !done) submit(true, reason); };
    const onFs = () => { if (!document.fullscreenElement) violate('Thoát chế độ toàn màn hình'); };
    const onVis = () => { if (document.hidden) violate('Chuyển sang tab / cửa sổ khác'); };
    const onBlur = () => { setTimeout(() => { if (!document.hasFocus()) violate('Rời khỏi cửa sổ bài thi (chuyển ứng dụng khác)'); }, 150); };
    const onHide = () => { if (done) return; done = true; try { fetch(`${FB}/${ROOT}/${path}.json`, {method: 'PATCH', keepalive: true, body: JSON.stringify({code: ed.get(), status: 'submitted', submittedAt: nowMs(), auto: true, reason: 'Đóng / tải lại trang'})}); } catch (e) {} };
    const onKey = e => { if (e.key === 'F9') { e.preventDefault(); con.start(); } if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); dirty = true; save(); } };
    document.addEventListener('fullscreenchange', onFs); document.addEventListener('visibilitychange', onVis); window.addEventListener('blur', onBlur); window.addEventListener('pagehide', onHide); document.addEventListener('keydown', onKey, true);
    setTimeout(() => { armed = true; }, 1500);
    const clock = setInterval(() => {
      const left = ex.end - nowMs(), c = $('#exClock'); if (!c) return;
      c.textContent = '⏱ ' + hms(left); c.classList.toggle('warn', left < 5 * 60e3);
      if (left <= 0) { armed = true; submit(true, 'Hết giờ làm bài'); }
    }, 500);
    $('#exSubmit').onclick = async () => { if (await ask('Bạn chắc chắn muốn <b>nộp bài</b>? Sau khi nộp sẽ không sửa được nữa.', 'Nộp bài')) submit(false, ''); };
    ed.focus();
  }
});

/* ---------- Admin: xem bài nộp & chấm điểm ---------- */
route('examsub', ['admin'], async id => {
  await syncClock();
  const [ex, subs] = await Promise.all([DB.get('exams/' + id), DB.list('examSubs/' + id)]);
  if (!ex) throw new Error('Không có bài thi này');
  const us = await students(ex.cls && ex.cls !== 'all' ? ex.cls : undefined);
  const ids = [...new Set([...us.map(s => s.id), ...Object.keys(subs)])];
  const nameOf = uid => { const s = us.find(x => x.id === uid); return s ? fullName(s) : (subs[uid] && subs[uid].name) || uid; };
  const clsOf = uid => { const s = us.find(x => x.id === uid); return s ? s.cls : (subs[uid] && subs[uid].cls) || ''; };
  const graded = Object.values(subs).filter(s => s.score != null).length, sent = Object.values(subs).filter(s => s.status === 'submitted').length;
  $('#app').innerHTML = `<a href="#/exams">← Thi thực hành</a><div class="row" style="margin-top:8px"><h2 style="margin:0">📋 ${esc(ex.title)}</h2><span class="sp"></span>
    <select id="pcol">${COLS.map(c => `<option value="${c.k}" ${c.k === 'thi' ? 'selected' : ''}>${c.t}</option>`).join('')}</select><button class="btn ok" id="push">⬆ Đưa điểm vào bảng điểm</button><button class="btn" id="xls">⬇ Excel</button></div>
    <p class="muted">${dtVN(ex.start)} → ${dtVN(ex.end)} · ${ex.cls && ex.cls !== 'all' ? 'Lớp ' + clsName(ex.cls) : 'Tất cả lớp'} · Đã nộp <b>${sent}</b> · Đã chấm <b>${graded}</b></p>
    <div class="card tw"><table><tr><th class="c">STT</th><th>Mã HSSV</th><th>Họ và tên</th><th class="c">Lớp</th><th>Trạng thái</th><th>Nộp lúc</th><th class="c">Điểm</th><th class="c">Thao tác</th></tr>
    ${ids.map((u, i) => { const s = subs[u]; return `<tr><td class="c">${i + 1}</td><td>${esc(u)}</td><td style="white-space:nowrap">${esc(nameOf(u))}</td><td class="c">${clsOf(u) ? clsName(clsOf(u)) : ''}</td><td>${subLabel(s)}</td><td style="white-space:nowrap">${s && s.submittedAt ? dtVN(s.submittedAt) : ''}</td><td class="c"><b>${s && s.score != null ? s.score : ''}</b></td>
      <td class="c" style="white-space:nowrap">${s ? `<button class="btn pri sm" data-g="${esc(u)}">🔍 Xem & chấm</button> <button class="btn sm" data-rs="${esc(u)}">↺ Cho thi lại</button>` : ''}</td></tr>`; }).join('')}</table></div>
    <div id="grade"></div>`;
  const grade = u => {
    const s = subs[u]; const box = $('#grade');
    box.innerHTML = `<div class="card"><div class="row"><h3 style="margin:0">Bài làm: ${esc(nameOf(u))} (${esc(u)})</h3><span class="sp"></span>${subLabel(s)}</div>
      <p class="muted" style="margin:6px 0">Vào thi ${s.enters || 1} lần · Bắt đầu ${s.startedAt ? dtVN(s.startedAt) : '?'} · Nộp ${s.submittedAt ? dtVN(s.submittedAt) : '(chưa nộp – code đang lưu tạm)'}</p>
      <div class="split"><div><pre style="max-height:520px"><code>${hl(s.code || '')}</code></pre></div>
      <div><div class="gcon" style="height:360px;display:flex;flex-direction:column;border:1px solid var(--bd)">${consoleHTML()}</div><div class="row" style="margin-top:8px"><button class="btn ok sm" id="gRun">▶ Chạy thử code của SV</button><button class="btn sm" id="gStop">■ Dừng</button></div>
      <label style="display:block;margin-top:12px;font-weight:600">Điểm (0 – 10)</label><input id="gScore" inputmode="decimal" style="width:120px" value="${s.score ?? ''}">
      <label style="display:block;margin-top:8px;font-weight:600">Nhận xét (sinh viên xem được)</label><textarea id="gCmt" rows="3">${esc(s.comment || '')}</textarea>
      <div class="row" style="margin-top:10px"><button class="btn pri" id="gSave">💾 Lưu điểm</button>${(() => { const k = ids.filter(x => subs[x]); const n = k[k.indexOf(u) + 1]; return n ? `<button class="btn" id="gNext" data-n="${esc(n)}">Bài tiếp theo ▶</button>` : ''; })()}</div></div></div></div>`;
    const con = makeConsole($('.gcon', box), () => s.code || '');
    $('#gRun').onclick = () => con.start(); $('#gStop').onclick = () => con.stop();
    $('#gSave').onclick = async () => { const v = num($('#gScore').value); if (v === null || v < 0 || v > 10) return toast('Điểm phải từ 0 đến 10'); await DB.patch(`examSubs/${id}/${u}`, {score: v, comment: $('#gCmt').value.trim(), gradedAt: Date.now()}); toast('Đã lưu điểm'); s.score = v; s.comment = $('#gCmt').value.trim(); const row = $(`[data-g="${CSS.escape(u)}"]`).closest('tr'); row.children[6].innerHTML = `<b>${v}</b>`; };
    const nx = $('#gNext'); if (nx) nx.onclick = () => grade(nx.dataset.n);
    box.scrollIntoView({behavior: 'smooth', block: 'start'});
  };
  $$('[data-g]').forEach(b => b.onclick = () => grade(b.dataset.g));
  $$('[data-rs]').forEach(b => b.onclick = async () => { if (await ask(`Xóa bài làm của <b>${esc(nameOf(b.dataset.rs))}</b> để sinh viên được thi lại? Code đã nộp sẽ mất.`, 'Cho thi lại')) { await DB.del(`examSubs/${id}/${b.dataset.rs}`); router(); } });
  $('#push').onclick = async () => {
    const col = $('#pcol').value, list = Object.entries(subs).filter(([, s]) => s.score != null);
    if (!list.length) return toast('Chưa có bài nào được chấm');
    if (!await ask(`Ghi điểm của ${list.length} sinh viên vào cột "${colName(col)}" của bảng điểm (ghi đè điểm cũ ở cột này)?`, 'Ghi điểm')) return;
    await Promise.all(list.map(([u, s]) => DB.patch(`scores/${clsOf(u) || 'K19'}/${u}`, {[col]: s.score}))); toast('Đã cập nhật bảng điểm');
  };
  $('#xls').onclick = () => saveExcel('ThiThucHanh_' + id + '.xlsx', [['Kết quả', [['STT', 'Mã HSSV', 'Họ và tên', 'Lớp', 'Trạng thái', 'Tự nộp - lý do', 'Nộp lúc', 'Điểm', 'Nhận xét'], ...ids.map((u, i) => { const s = subs[u] || {}; return [i + 1, u, nameOf(u), clsOf(u) ? clsName(clsOf(u)) : '', !subs[u] ? 'Chưa thi' : s.status === 'submitted' ? 'Đã nộp' : 'Đang làm', s.auto ? s.reason : '', s.submittedAt ? dtVN(s.submittedAt) : '', s.score ?? '', s.comment || '']; })]]]).catch(e => toast(e.message));
});
