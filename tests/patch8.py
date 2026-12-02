p = 'js/data.js'
s = open(p, encoding='utf-8').read()
anchor = "Q('Lệnh nào kết thúc lần lặp hiện tại và sang lần tiếp?', ['break', 'continue', 'return', 'goto'], 1)]},"
assert s.count(anchor) == 1
new = r"""Q('Lệnh nào kết thúc lần lặp hiện tại và sang lần tiếp?', ['break', 'continue', 'return', 'goto'], 1),
    Q('Hàm nào dùng để in ra màn hình?', ['scanf', 'printf', 'main', 'int'], 1),
    Q('Kiểu dữ liệu nào dùng để lưu số thực?', ['int', 'char', 'float', 'void'], 2),
    Q('Kiểu dữ liệu nào dùng để lưu một ký tự?', ['char', 'int', 'float', 'double'], 0),
    Q('Chương trình C bắt đầu chạy từ hàm nào?', ['start', 'main', 'begin', 'run'], 1),
    Q('Cuối mỗi câu lệnh trong C thường có dấu gì?', ['Dấu chấm .', 'Dấu chấm phẩy ;', 'Dấu hai chấm :', 'Dấu phẩy ,'], 1),
    Q('Cách viết chú thích trên một dòng là?', ['// nội dung', '## nội dung', '** nội dung', '-- nội dung'], 0),
    Q('Muốn dùng printf và scanf cần khai báo thư viện nào?', ['<math.h>', '<stdio.h>', '<string.h>', '<time.h>'], 1),
    Q('Kết quả của 10 % 3 là?', ['0', '1', '3', '3.33'], 1),
    Q('Kết quả của 20 / 5 là?', ['4', '5', '0', '25'], 0),
    Q('Câu lệnh i++ có ý nghĩa gì?', ['i giảm 1', 'i tăng 1', 'i nhân 2', 'i gán bằng 0'], 1),
    Q('Toán tử && có nghĩa là?', ['Hoặc', 'Và', 'Phủ định', 'Bằng'], 1),
    Q('Toán tử || có nghĩa là?', ['Hoặc', 'Và', 'Phủ định', 'Khác'], 0),
    Q('Toán tử != có nghĩa là?', ['Bằng', 'Khác', 'Lớn hơn', 'Nhỏ hơn hoặc bằng'], 1),
    Q('Đoạn code in ra gì?', ['A', 'B', 'AB', 'Không in gì'], 0, 'int a = 5;\nif (a > 3) printf("A");\nelse printf("B");'),
    Q('Khối else được chạy khi nào?', ['Khi if đúng', 'Khi if sai', 'Luôn luôn', 'Không bao giờ'], 1),
    Q('Trong switch, dùng lệnh nào để kết thúc một nhánh case?', ['stop', 'break', 'exit', 'end'], 1),
    Q('Nhánh default trong switch chạy khi nào?', ['Khi không có case nào khớp', 'Khi case đầu tiên khớp', 'Luôn chạy đầu tiên', 'Không bao giờ chạy'], 0),
    Q('Vòng lặp for (int i = 1; i <= 3; i++) lặp mấy lần?', ['2 lần', '3 lần', '4 lần', 'Vô hạn'], 1),
    Q('Đoạn code in ra bao nhiêu dấu *?', ['3', '4', '5', '1'], 1, 'for (int i = 1; i <= 4; i++)\n    printf("*");'),
    Q('Sau khi chạy đoạn code, x bằng bao nhiêu?', ['3', '2', '5', '32'], 2, 'int x = 3;\nx = x + 2;'),
    Q('Mã định dạng dùng để in số nguyên là?', ['%d', '%f', '%c', '%s'], 0),
    Q('Mã định dạng dùng để in số thực là?', ['%d', '%f', '%c', '%s'], 1),
    Q('Mã định dạng dùng để in một ký tự là?', ['%d', '%f', '%c', '%s'], 2),
    Q('Trong scanf("%d", &n), dấu & dùng để làm gì?', ['Lấy địa chỉ của biến n', 'Nhân hai số', 'So sánh hai số', 'Viết chú thích'], 0),
    Q('Tên biến nào đặt ĐÚNG quy tắc?', ['2diem', 'tong diem', 'tong_diem', 'int'], 2)]},"""
s = s.replace(anchor, new)
open(p, 'w', encoding='utf-8').write(s)
