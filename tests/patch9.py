p = 'js/data.js'
s = open(p, encoding='utf-8').read()
start = s.index("/* Xáo trộn cố định thứ tự đáp án đề 1 tiết lần 1")
end = s.index("const DEFAULT_LABS = [")
new = r"""/* Đề KT 1 tiết K18 - lần 1: 40 câu (28 dễ + 8 trung bình khá + 4 giỏi ≈ 7 / 2 / 1 điểm) */
DEFAULT_QUIZZES.push({id: 'd-1t-k18-1', title: 'KT 1 Tiết K18 - Lần 1', kind: '1t', col: 't1_1', minutes: 45, builtin: true, questions: [
  /* ----- 28 câu dễ ----- */
  Q('Đoạn code in ra gì?', ['8', '53', '5+3', '3'], 0, 'printf("%d", 5 + 3);'),
  Q('Kết quả của phép tính 15 - 6 là?', ['9', '21', '8', '10'], 0),
  Q('Kết quả của phép tính 4 * 5 là?', ['9', '20', '45', '1'], 1),
  Q('Với hai số nguyên, kết quả của 17 / 5 là?', ['3.4', '3', '4', '2'], 1),
  Q('Kết quả của 17 % 5 là?', ['3', '2', '1', '0'], 1),
  Q('Cách khai báo biến nguyên a đúng là?', ['int a;', 'integer a;', 'a int;', 'int = a;'], 0),
  Q('Cách khai báo biến thực x đúng là?', ['float x;', 'real x;', 'x float;', 'decimal x;'], 0),
  Q('Đoạn code in ra gì?', ['10', 'n', '0', 'Báo lỗi'], 0, 'int n = 10;\nprintf("%d", n);'),
  Q('Mã định dạng dùng để in số nguyên là?', ['%d', '%f', '%c', '%s'], 0),
  Q('Mã định dạng dùng để in số thực là?', ['%d', '%f', '%c', '%s'], 1),
  Q('Câu lệnh nhập một số nguyên vào biến a đúng là?', ['scanf("%d", &a);', 'scanf("%d", a);', 'scanf("%f", &a);', 'scanf(a);'], 0),
  Q('Câu lệnh nhập một số thực vào biến float x đúng là?', ['scanf("%d", &x);', 'scanf("%f", &x);', 'scanf("%f", x);', 'scanf(x);'], 1),
  Q('Đoạn code in ra gì?', ['3.14', '3.1', '3.14159', '3'], 0, 'printf("%.2f", 3.14159);'),
  Q('Đoạn code in ra gì?', ['3', '3.5', '4', '2'], 0, 'int a = 7 / 2;\nprintf("%d", a);'),
  Q('Đoạn code in ra gì?', ['3.5', '3', '3.0', '4'], 0, 'float f = 7 / 2.0;\nprintf("%.1f", f);'),
  Q('Câu lệnh if (a > b) có nghĩa là?', ['Nếu a lớn hơn b', 'Nếu a nhỏ hơn b', 'Gán a bằng b', 'Nếu a bằng b'], 0),
  Q('Đoạn code in ra gì?', ['Chan', 'Le', 'ChanLe', 'Không in gì'], 0, 'int a = 10;\nif (a % 2 == 0) printf("Chan");\nelse printf("Le");'),
  Q('Điều kiện "a bằng b" viết đúng là?', ['a == b', 'a = b', 'a => b', 'a === b'], 0),
  Q('Số nguyên n là số chẵn khi?', ['n % 2 == 0', 'n / 2 == 0', 'n % 2 == 1', 'n * 2 == 0'], 0),
  Q('Đoạn code in ra gì?', ['B', 'A', 'C', 'BC'], 0, 'int t = 2;\nswitch (t) {\n    case 1: printf("A"); break;\n    case 2: printf("B"); break;\n    default: printf("C");\n}'),
  Q('Nếu quên break ở một case trong switch thì chuyện gì xảy ra?', ['Chương trình chạy tiếp xuống case bên dưới', 'Báo lỗi biên dịch', 'Chương trình dừng ngay', 'Không có gì thay đổi'], 0),
  Q('Biểu thức nào cho ra số lớn hơn trong hai số a và b?', ['(a > b) ? a : b', '(a > b) ? b : a', 'a > b ? : a b', 'if a > b'], 0),
  Q('Đoạn code cho max bằng bao nhiêu?', ['9', '4', '13', '5'], 0, 'int a = 4, b = 9;\nint max = (a > b) ? a : b;'),
  Q('Năm nào sau đây là năm nhuận?', ['2024', '2023', '2025', '2026'], 0),
  Q('Điều kiện "năm chia hết cho 4" viết đúng là?', ['nam % 4 == 0', 'nam / 4 == 0', 'nam % 4 = 0', 'nam % 4 == 4'], 0),
  Q('Biến dùng để lưu giá trị 3.75 nên khai báo kiểu nào?', ['float', 'int', 'char', 'void'], 0),
  Q('Biến dùng để lưu số lượng sinh viên (ví dụ 35) nên khai báo kiểu nào?', ['int', 'float', 'double', 'void'], 0),
  Q('Đoạn code in ra gì?', ['13', '12', '7', '34'], 0, 'int a = 3, b = 4;\nprintf("%d", a * b + 1);'),
  /* ----- 8 câu trung bình khá ----- */
  Q('Đoạn code in ra gì?', ['B', 'A', 'C', 'Không in gì'], 0, 'int a = 5;\nif (a > 0) {\n    if (a % 2 == 0) printf("A");\n    else printf("B");\n} else printf("C");'),
  Q('Năm 1900 có phải là năm nhuận không?', ['Không, vì chia hết cho 100 nhưng không chia hết cho 400', 'Có, vì chia hết cho 4', 'Có, vì chia hết cho 100', 'Không, vì không chia hết cho 4'], 0),
  Q('Đoạn code in ra gì?', ['3.0', '3.3', '3', '3.33'], 0, 'int a = 10, b = 3;\nfloat r = a / b;\nprintf("%.1f", r);'),
  Q('Đoạn code in ra giá trị x bằng bao nhiêu?', ['5', '3', '7', '4'], 0, 'int x = 7;\nx = x % 4 + x / 4 * 2;\nprintf("%d", x);'),
  Q('Đoạn code in ra gì?', ['10', '20', '1', '3'], 0, 'printf("%d", 3 > 2 ? 10 : 20);'),
  Q('Đoạn code in ra gì? (chú ý thiếu break)', ['23', '2', '123', '234'], 0, 'int n = 2;\nswitch (n) {\n    case 1: printf("1");\n    case 2: printf("2");\n    case 3: printf("3"); break;\n    default: printf("0");\n}'),
  Q('Đoạn code in ra gì?', ['3', '1', '2', 'Không in gì'], 0, 'int a = 5, b = 5;\nif (a > b) printf("1");\nelse if (a < b) printf("2");\nelse printf("3");'),
  Q('Nhập a = 7, b = 2. Đoạn code in ra gì?', ['3.50', '3', '3.00', '4.00'], 0, 'int a, b;\nscanf("%d %d", &a, &b);\nprintf("%.2f", (float)a / b);'),
  /* ----- 4 câu giỏi ----- */
  Q('Đoạn code in ra gì?', ['N', 'Y', 'YN', 'Báo lỗi'], 0, 'int n = 2100;\nif (n % 400 == 0 || (n % 4 == 0 && n % 100 != 0))\n    printf("Y");\nelse printf("N");'),
  Q('Đoạn code cho m bằng bao nhiêu?', ['8', '5', '3', '0'], 0, 'int a = 5, b = 8, c = 3;\nint m = (a > b) ? ((a > c) ? a : c)\n                : ((b > c) ? b : c);'),
  Q('Đoạn code in ra gì?', ['4.5', '4', '5', '2.5'], 0, 'float k = 5 / 2 + 5 / 2.0;\nprintf("%.1f", k);'),
  Q('Đoạn code in ra số ngày bằng bao nhiêu?', ['29', '28', '30', '31'], 0, 'int th = 2, nam = 2024, ngay;\nswitch (th) {\n    case 2: ngay = (nam % 4 == 0) ? 29 : 28; break;\n    case 4: case 6: ngay = 30; break;\n    default: ngay = 31;\n}\nprintf("%d", ngay);')
]});

/* Xáo trộn cố định thứ tự đáp án để đáp án đúng không dồn vào một vị trí */
['d-1t-1', 'd-1t-k18-1'].forEach((id, k) => {
  const q = DEFAULT_QUIZZES.find(x => x.id === id); let seed = 7 + k * 11;
  const rnd = () => (seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff) / 0x7fffffff;
  q.questions.forEach(x => { const ans = x.o[x.a]; for (let i = x.o.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [x.o[i], x.o[j]] = [x.o[j], x.o[i]]; } x.a = x.o.indexOf(ans); });
});

"""
s = s[:start] + new + s[end:]
open(p, 'w', encoding='utf-8').write(s)
