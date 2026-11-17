def edit(path, pairs):
    s = open(path, encoding='utf-8').read()
    for a, b in pairs:
        assert a in s, (path, a[:70])
        s = s.replace(a, b, 1)
    open(path, 'w', encoding='utf-8').write(s)

edit('js/core.js', [
 ("async function students(cls) {", """/* Chuyển dữ liệu cũ (chưa chia lớp) sang đúng lớp của từng sinh viên – chạy an toàn, chỉ xóa bản cũ sau khi đã ghi bản mới */
let _mig = null;
function migrateLegacy() {
  return _mig || (_mig = (async () => {
    const [sc, at, us] = await Promise.all([DB.list('scores'), DB.list('attendance'), DB.list('users')]);
    const clsOf = id => (us[id] && us[id].cls) || 'K19';
    for (const [k, v] of Object.entries(sc)) {
      if (CLASSES.some(c => c.id === k) || !us[k] || us[k].role !== 'student') continue;
      await DB.patch(`scores/${clsOf(k)}/${k}`, v); await DB.del('scores/' + k);
    }
    for (const [d, v] of Object.entries(at)) {
      if (!/^\\d{4}-\\d{2}-\\d{2}$/.test(d)) continue;
      const by = {}; for (const [id, st] of Object.entries(v || {})) (by[clsOf(id)] ||= {})[id] = st;
      for (const [c, obj] of Object.entries(by)) await DB.patch(`attendance/${c}/${d}`, obj);
      await DB.del('attendance/' + d);
    }
  })().catch(e => { _mig = null; console.warn('migrate', e); }));
}
async function students(cls) {"""),
 ("  window.scrollTo(0, 0); loading();\n  try { await rt.fn(", "  window.scrollTo(0, 0); loading();\n  try { if (['', 'scores', 'rank', 'attendance'].includes(key)) await migrateLegacy(); await rt.fn("),
])
