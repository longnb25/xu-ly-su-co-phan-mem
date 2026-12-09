require('../js/cint.js');
// Mô phỏng console tương tác: chạy lại với dữ liệu tích lũy mỗi lần người dùng nhập một dòng
function sim(code, lines) {
  const inputs = []; let shown = 0, tr = '';
  for (let k = 0; ; k++) {
    const r = CInterp.run(code, inputs.map(l => l + '\n').join(''), {interactive: true});
    tr += r.out.slice(shown); shown = r.out.length;
    if (r.needInput) { if (k >= lines.length) { tr += '[CHỜ NHẬP]'; break; } tr += lines[k] + '\n'; inputs.push(lines[k]); continue; }
    tr += r.err ? '\n[LỖI] ' + r.err : '\n[KẾT THÚC ' + r.exit + ']'; break;
  }
  return tr;
}
const code = String.raw`#include <stdio.h>
int main() {
  int a, b; char ten[20];
  printf("Nhap ten: "); scanf("%s", ten);
  printf("Nhap a: "); scanf("%d", &a);
  printf("Nhap b: "); scanf("%d", &b);
  printf("Xin chao %s, tong = %d\n", ten, a + b);
  return 0;
}`;
console.log(sim(code, ['Long', '5', '7']));
console.log('---');
console.log(sim(code, ['Long']));
console.log('---');
console.log(sim(String.raw`#include <stdio.h>
int main(){ int n, s = 0, x; printf("n = "); scanf("%d", &n); for (int i = 0; i < n; i++) { printf("x%d = ", i + 1); scanf("%d", &x); s += x; } printf("Tong %d\n", s); }`, ['3', '1 2', '3']));
// chế độ thường vẫn như cũ
console.log(JSON.stringify(CInterp.run('int main(){int a; scanf("%d",&a); printf("%d",a);}', '')));
