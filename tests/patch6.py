import re

def edit(path, pairs):
    s = open(path, encoding='utf-8').read()
    for a, b in pairs:
        assert a in s, (path, a[:70])
        s = s.replace(a, b)
    open(path, 'w', encoding='utf-8').write(s)

# ---------- data.js ----------
edit('js/data.js', [
 ("const SEED_STUDENTS = [", """const SEED_K18 = [
  ['180CIT0262', 'Nguyễn Trần Trung', 'Hiếu', 'Cao đẳng', ''], ['180CIT0252', 'Nguyễn Hoàng', 'Phong', 'Cao đẳng', ''],
  ['180CIT0274', 'Nguyễn Văn', 'Phước', 'Cao đẳng', ''], ['181TIT0113', 'Nguyễn Thị Ngọc', 'Hà', 'Trung Cấp', ''],
  ['181TIT0047', 'Lý Trịnh Gia', 'Hân', 'Trung Cấp', ''], ['180TIT0261', 'Huỳnh Duy', 'Khả', 'Trung Cấp', ''],
  ['181TIT0178', 'Phan Nguyễn Anh', 'Kiệt', 'Trung Cấp', ''], ['181TIT0192', 'Hồ Hoàng Nhật', 'Nam', 'Trung Cấp', ''],
  ['181TIT0323', 'Nguyễn Hoàng', 'Nam', 'Trung Cấp', ''], ['181TIT0210', 'Phan Minh', 'Nhật', 'Trung Cấp', ''],
  ['181TIT0318', 'Hồ Đức', 'Thắng', 'Trung Cấp', ''], ['181TIT0142', 'Lê Trọng Minh', 'Trí', 'Trung Cấp', ''],
  ['180TIT0286', 'Huỳnh Anh', 'Tuấn', 'Trung Cấp', '']
];
const SEED_STUDENTS = ["""),
 ("const SAMPLE_CODE", "const CLASSES = [{id: 'K19', name: 'K19IT'}, {id: 'K18', name: 'K18IT'}];\nconst SEEDS = () => ({K19: SEED_STUDENTS, K18: SEED_K18});\nconst SAMPLE_CODE"),
 ("Xin chao K19IT", "Xin chao lop IT"),
])
# ---------- lessons ----------
s = open('js/lessons1.js', encoding='utf-8').read()
s = s.replace("Xin chao lop K19IT", "Xin chao lop IT").replace("Lop\\t: K19IT", "Lop\\t: IT").replace("lớp K19IT", "lớp IT").replace("K19IT", "IT")
open('js/lessons1.js', 'w', encoding='utf-8').write(s)
s = open('js/lessons2.js', encoding='utf-8').read()
s = s.replace('chaoMung("K19IT")', 'chaoMung("lop IT")').replace("lớp K19IT", "lớp IT").replace("K19IT", "IT")
open('js/lessons2.js', 'w', encoding='utf-8').write(s)
edit('tests/all.js', [("Xin chao K19IT", "Xin chao lop IT")])

# ---------- core.js ----------
edit('js/core.js', [
 ("""async function students() {
  const u = await DB.list('users');
  return Object.entries(u).filter(([, v]) => v.role === 'student').map(([id, v]) => ({id, ...v}))""",
  """const clsName = id => (CLASSES.find(c => c.id === id) || CLASSES[0]).name;
function curCls() { if (isStudent()) return S.user.cls || 'K19'; try { return localStorage.getItem('vb_cls') || 'K19'; } catch (e) { return 'K19'; } }
function clsTabs() {
  if (isStudent()) return `<div class="tag" style="margin-bottom:12px">🎓 Lớp ${clsName(curCls())}</div>`;
  return `<div class="seg clsbar" style="width:max-content;margin-bottom:14px">${CLASSES.map(c => `<button data-cls="${c.id}" class="${c.id === curCls() ? 'on' : ''}">Lớp ${c.name}</button>`).join('')}</div>`;
}
function bindCls() { $$('.clsbar button').forEach(b => b.onclick = () => { try { localStorage.setItem('vb_cls', b.dataset.cls); } catch (e) {} router(); }); }
async function students(cls) {
  const u = await DB.list('users');
  return Object.entries(u).filter(([, v]) => v.role === 'student' && (!cls || (v.cls || 'K19') === cls)).map(([id, v]) => ({id, cls: 'K19', ...v}))"""),
 ("S.user = {id, role: u.role, name: fullName(u)};", "S.user = {id, role: u.role, name: fullName(u), cls: u.cls || 'K19'};"),
 ("const sc = await DB.get('scores/' + S.user.id) || {};", "const sc = await DB.get('scores/' + curCls() + '/' + S.user.id) || {};"),
 ("LẬP TRÌNH C · 18 BUỔI · K19IT", "LẬP TRÌNH C · 18 BUỔI · K18IT &amp; K19IT"),
])
# ---------- index.html ----------
s = open('index.html', encoding='utf-8').read()
s = s.replace("LẬP TRÌNH C · K19IT", "LẬP TRÌNH C · K18 · K19").replace("© K19IT · Học C", "© K18IT · K19IT · Học C")
open('index.html', 'w', encoding='utf-8').write(s)

# ---------- admin.js ----------
edit('js/admin.js', [
 # students
 ("  const list = await students();\n  $('#app').innerHTML = `<div class=\"row\"><h2>👥 Danh sách lớp (${list.length} sinh viên)</h2>",
  "  const cls = curCls(), list = await students(cls);\n  $('#app').innerHTML = `${clsTabs()}<div class=\"row\"><h2>👥 Lớp ${clsName(cls)} (${list.length} sinh viên)</h2>"),
 ("📥 Nhập K19IT mẫu", "📥 Nhập ${clsName(cls)} mẫu"),
 ("Bấm \"Nhập K19IT mẫu\" hoặc", "Bấm \"Nhập ${clsName(cls)} mẫu\" hoặc"),
 ("  const reload = () => router();\n  async function upsert", "  bindCls();\n  const reload = () => router();\n  async function upsert"),
 ("{ho: rec.ho, ten: rec.ten, name: (rec.ho + ' ' + rec.ten).trim(), he: rec.he, note: rec.note});\n    else await DB.set('users/' + id, await makeAccount({role: 'student', ho: rec.ho,",
  "{ho: rec.ho, ten: rec.ten, name: (rec.ho + ' ' + rec.ten).trim(), he: rec.he, note: rec.note});\n    else await DB.set('users/' + id, await makeAccount({role: 'student', cls, ho: rec.ho,"),
 ("DB.del('scores/' + b.dataset.d)", "DB.del('scores/' + cls + '/' + b.dataset.d)"),
 ("Nhập 14 sinh viên lớp K19IT từ file Excel mẫu?", "Nhập ' + SEEDS()[cls].length + ' sinh viên lớp ' + clsName(cls) + ' từ danh sách mẫu?"),
 ("for (const [id, ho, ten, he, note] of SEED_STUDENTS) { if (!await DB.get('users/' + id)) await DB.set('users/' + id, await makeAccount({role: 'student', ho,",
  "for (const [id, ho, ten, he, note] of SEEDS()[cls]) { if (!await DB.get('users/' + id)) await DB.set('users/' + id, await makeAccount({role: 'student', cls, ho,"),
 # scores
 ("  const [list, scores] = await Promise.all([students(), DB.list('scores')]);\n  const edit = isAdmin(), me = S.user && S.user.id;",
  "  const cls = curCls(), [list, scores] = await Promise.all([students(cls), DB.list('scores/' + cls)]);\n  const edit = isAdmin(), me = S.user && S.user.id;"),
 ("$('#app').innerHTML = `${mineBox}<div class=\"row\"><h2>📊 Bảng điểm lớp K19IT</h2>", "$('#app').innerHTML = `${mineBox}${clsTabs()}<div class=\"row\"><h2>📊 Bảng điểm lớp ${clsName(cls)}</h2>"),
 ("saveExcel('BangDiem_K19IT.xlsx'", "saveExcel('BangDiem_' + clsName(cls) + '.xlsx'"),
 ("  if (edit) $$('input.sc')", "  bindCls();\n  if (edit) $$('input.sc')"),
 ("DB.patch('scores/' + inp.dataset.id,", "DB.patch('scores/' + cls + '/' + inp.dataset.id,"),
 # rank
 ("  const [list, scores] = await Promise.all([students(), DB.list('scores')]);\n  const rows =", "  const cls = curCls(), [list, scores] = await Promise.all([students(cls), DB.list('scores/' + cls)]);\n  const rows ="),
 ("$('#app').innerHTML = `<h2>🏆 Bảng xếp hạng điểm của lớp</h2>", "$('#app').innerHTML = `${clsTabs()}<h2>🏆 Bảng xếp hạng lớp ${clsName(cls)}</h2>"),
 ("<td><b>${fmt(r.avg)}</b></td><td>${xepLoai(r.avg)}</td></tr>`).join('') || '<tr><td colspan=\"9\" class=\"center muted\">Chưa có điểm.</td></tr>'}</table></div>`;\n});",
  "<td><b>${fmt(r.avg)}</b></td><td>${xepLoai(r.avg)}</td></tr>`).join('') || '<tr><td colspan=\"9\" class=\"center muted\">Chưa có điểm.</td></tr>'}</table></div>`;\n  bindCls();\n});") if False else ("</table></div>`;\n});\n\n/* ---------- Điểm danh", "</table></div>`;\n  bindCls();\n});\n\n/* ---------- Điểm danh"),
 # attendance
 ("  const [list, att] = await Promise.all([students(), DB.list('attendance')]);", "  const cls = curCls(), [list, att] = await Promise.all([students(cls), DB.list('attendance/' + cls)]);"),
 ("  $('#app').innerHTML = `${editor}<div class=\"row\"><h2>🗓 Danh sách điểm danh</h2>", "  $('#app').innerHTML = `${clsTabs()}${editor}<div class=\"row\"><h2>🗓 Điểm danh lớp ${clsName(cls)}</h2>"),
 ("saveExcel('DiemDanh_K19IT.xlsx'", "saveExcel('DiemDanh_' + clsName(cls) + '.xlsx'"),
 ("  if (!isAdmin()) return;\n  const draw", "  bindCls();\n  if (!isAdmin()) return;\n  const draw"),
 ("DB.set('attendance/' + d, data)", "DB.set('attendance/' + cls + '/' + d, data)"),
 ("DB.del('attendance/' + d)", "DB.del('attendance/' + cls + '/' + d)"),
])

# ---------- quiz.js: đẩy điểm đúng lớp ----------
edit('js/quiz.js', [
 ("const q = by(b.dataset.r), us = await students(), rr = res[q.id] || {};", "const q = by(b.dataset.r), us = await students(), rr = res[q.id] || {}, U = Object.fromEntries(us.map(s => [s.id, s]));"),
 ("<table><tr><th>Sinh viên</th><th class=\"c\">Điểm</th>", "<table><tr><th>Sinh viên</th><th class=\"c\">Lớp</th><th class=\"c\">Điểm</th>"),
 ("<tr><td>${esc(fullName(s))}</td><td class=\"c\"><b>${r ? r.score : ''}</b></td>", "<tr><td>${esc(fullName(s))}</td><td class=\"c\">${clsName(s.cls)}</td><td class=\"c\"><b>${r ? r.score : ''}</b></td>"),
 ("DB.patch('scores/' + uid, {[q.col]: r.score})", "DB.patch('scores/' + ((U[uid] || {}).cls || 'K19') + '/' + uid, {[q.col]: r.score})"),
])
# ---------- learn.js: ma trận thực hành hiện lớp ----------
edit('js/learn.js', [
 ("<tr><td>${esc(fullName(s))}</td>${labs.map(x => { const m = (subs[x.id] || {})[s.id];", "<tr><td>${esc(fullName(s))} <span class=\"tag\">${clsName(s.cls)}</span></td>${labs.map(x => { const m = (subs[x.id] || {})[s.id];"),
])
print('OK')
