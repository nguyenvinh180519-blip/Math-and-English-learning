/**
 * Built-in Sample Decks covering Math & English from Grade 1 to University.
 */

export const SAMPLE_DECKS = [
  {
    id: 'sample-toan-cap-1-2',
    isSample: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    markdown: `#mon: toan
#cap: cap-2
#title: Toán Cấp 1 & Cấp 2: Phân số, Tìm x, Bậc hai & Pytago
#chu-de: Số học & Đại số cơ bản

### Chủ đề: Phân số & Tìm x
## Tính giá trị biểu thức phân số: $\\frac{2}{3} + \\frac{3}{4} = ?$
- [ ] $\\frac{5}{7}$
- [x] $\\frac{17}{12}$
- [ ] $\\frac{6}{12}$
- [ ] $\\frac{13}{12}$
> Giải thích: Quy đồng mẫu số chung là $12$: $\\frac{2}{3} + \\frac{3}{4} = \\frac{8}{12} + \\frac{9}{12} = \\frac{17}{12}$.

## Tìm $x$ biết: $3x - 7 = 14$
>> Đáp án: 7
> Giải thích: Chuyển $-7$ sang vế phải ta được $3x = 14 + 7 = 21 \\Rightarrow x = \\frac{21}{3} = 7$.

## Điền kết quả rút gọn: $\\frac{18}{24} = $ {{3/4|Tử/Mẫu}}
> Giải thích: Chia cả tử và mẫu cho ước chung lớn nhất là $6$: $\\frac{18 : 6}{24 : 6} = \\frac{3}{4}$.

### Chủ đề: Phương trình bậc hai
## Chọn TẤT CẢ các nghiệm của phương trình $x^2 - 5x + 6 = 0$:
- [x] $x = 2$
- [x] $x = 3$
- [ ] $x = -2$
- [ ] $x = 6$
> Giải thích: Phân tích thành nhân tử $(x - 2)(x - 3) = 0$, suy ra hai nghiệm là $x = 2$ và $x = 3$.

## Tính biệt thức $\\Delta$ của phương trình $2x^2 - 4x + 1 = 0$:
>> Đáp án: 8
> Giải thích: Áp dụng công thức $\\Delta = b^2 - 4ac = (-4)^2 - 4 \\cdot 2 \\cdot 1 = 16 - 8 = 8$.

### Chủ đề: Định lý Pytago
## Cho tam giác $ABC$ vuông tại $A$ có hai cạnh góc vuông $AB = 6\\text{ cm}$ và $AC = 8\\text{ cm}$. Độ dài cạnh huyền $BC$ (cm) là:
>> Đáp án: 10
> Giải thích: Theo định lý Pytago: $BC = \\sqrt{AB^2 + AC^2} = \\sqrt{6^2 + 8^2} = \\sqrt{36 + 64} = \\sqrt{100} = 10\\text{ cm}$.
`,
  },
  {
    id: 'sample-toan-cap-3-dai-hoc',
    isSample: true,
    createdAt: '2026-01-02T00:00:00.000Z',
    markdown: `#mon: toan
#cap: dai-hoc
#title: Toán Cấp 3 & Đại học: Đạo hàm, Tích phân, Ma trận & Xác suất
#chu-de: Giải tích & Đại số tuyến tính

### Chủ đề: Đạo hàm & Tích phân
## Đạo hàm của hàm số $f(x) = x^3 - 3x^2 + 2\\ln(x)$ tại $x > 0$ là:
- [x] $3x^2 - 6x + \\frac{2}{x}$
- [ ] $3x^2 - 3x + \\frac{2}{x}$
- [ ] $3x^2 - 6x + 2x$
- [ ] $x^2 - 6x + \\frac{1}{x}$
> Giải thích: Áp dụng $(x^n)' = n x^{n-1}$ và $(\\ln x)' = \\frac{1}{x}$, ta có $f'(x) = 3x^2 - 6x + \\frac{2}{x}$.

## Tính tích phân xác định: $\\int_{0}^{2} (3x^2 + 1)\\,dx$
>> Đáp án: 10
> Giải thích: Nguyên hàm là $F(x) = x^3 + x$. Thay cận: $F(2) - F(0) = (2^3 + 2) - 0 = 10$.

## Giá trị giới hạn $\\lim_{x \\to 0} \\frac{\\sin(3x)}{x}$ bằng {{3|Số nguyên}}
> Giải thích: Sử dụng giới hạn cơ bản $\\lim_{u \\to 0} \\frac{\\sin u}{u} = 1$: $\\lim_{x \\to 0} 3 \\cdot \\frac{\\sin(3x)}{3x} = 3 \\cdot 1 = 3$.

### Chủ đề: Ma trận 2x2
## Tính định thức của ma trận $A = \\begin{pmatrix} 4 & 2 \\\\ 3 & 5 \\end{pmatrix}$:
>> Đáp án: 14
> Giải thích: Với ma trận $2\\times 2$, $\\det(A) = ad - bc = 4 \\cdot 5 - 2 \\cdot 3 = 20 - 6 = 14$.

### Chủ đề: Xác suất có điều kiện
## Tính xác suất có điều kiện $P(A \\mid B)$ biết $P(A) = 0.5$, $P(B) = 0.4$ và $P(A \\cap B) = 0.2$:
- [ ] $0.25$
- [x] $0.5$
- [ ] $0.4$
- [ ] $0.8$
> Giải thích: Theo công thức xác suất có điều kiện: $P(A \\mid B) = \\frac{P(A \\cap B)}{P(B)} = \\frac{0.2}{0.4} = 0.5$.
`,
  },
  {
    id: 'sample-toan-cao-cap-dai-hoc',
    isSample: true,
    createdAt: '2026-01-05T00:00:00.000Z',
    markdown: `#mon: toan
#cap: dai-hoc
#title: Toán Cao Cấp Đại Học: Giải Tích, Đại Số Tuyến Tính & PTVP
#chu-de: Giải tích & Toán cao cấp

### Chủ đề: Giải tích 1 — Giới hạn & Tích phân
## Áp dụng quy tắc L'Hôpital, tính giới hạn: $\\lim_{x \\to 0} \\frac{e^x - 1 - x}{x^2}$
- [ ] $0$
- [x] $\\frac{1}{2}$
- [ ] $1$
- [ ] $+\\infty$
> Giải thích: Dạng $\\frac{0}{0}$, lấy đạo hàm tử và mẫu 2 lần: $\\lim_{x \\to 0} \\frac{e^x - 1}{2x} = \\lim_{x \\to 0} \\frac{e^x}{2} = \\frac{1}{2}$.

## Tính tích phân suy rộng: $\\int_{1}^{+\\infty} \\frac{1}{x^2}\\,dx$
>> Đáp án: 1
> Giải thích: $\\lim_{b \\to +\\infty} \\left[-\\frac{1}{x}\\right]_1^b = \\lim_{b \\to +\\infty} \\left(-\\frac{1}{b} + 1\\right) = 1$.

## Nguyên hàm của $\\int x e^x\\,dx$ (bỏ qua hằng số $C$) là:
- [x] $(x - 1)e^x$
- [ ] $(x + 1)e^x$
- [ ] $x^2 e^x$
- [ ] $x e^x - 1$
> Giải thích: Dùng tích phân từng phần với $u = x, dv = e^x dx \\Rightarrow du = dx, v = e^x$. Khi đó $\\int x e^x dx = x e^x - \\int e^x dx = (x - 1)e^x$.

### Chủ đề: Giải tích nhiều biến & Chuỗi số
## Cho hàm hai biến $f(x, y) = x^3 y + 2y^2$. Tính đạo hàm riêng $\\frac{\\partial f}{\\partial x}$ tại điểm $(1, 2)$:
>> Đáp án: 6
> Giải thích: Xem $y$ là hằng số, ta có $\\frac{\\partial f}{\\partial x} = 3x^2 y$. Thay $x = 1, y = 2$ được $3 \\cdot 1^2 \\cdot 2 = 6$.

## Chuỗi số nào sau đây **HỘI TỤ**?
- [ ] $\\sum_{n=1}^{\\infty} \\frac{1}{n}$ (Chuỗi điều hòa)
- [x] $\\sum_{n=1}^{\\infty} \\frac{1}{n^2}$
- [x] $\\sum_{n=0}^{\\infty} \\left(\\frac{1}{3}\\right)^n$
- [ ] $\\sum_{n=1}^{\\infty} \\frac{n}{n+1}$
> Giải thích: Chuỗi Riemann $\\sum \\frac{1}{n^\\alpha}$ hội tụ khi $\\alpha > 1$ (nên $\\sum \\frac{1}{n^2}$ hội tụ, còn $\\sum \\frac{1}{n}$ phân kỳ). Chuỗi cấp số nhân với $|q| = \\frac{1}{3} < 1$ cũng hội tụ.

### Chủ đề: Đại số tuyến tính (Giá trị riêng & Hạng ma trận)
## Tìm các giá trị riêng $\\lambda$ của ma trận $A = \\begin{pmatrix} 2 & 0 \\\\ 1 & 5 \\end{pmatrix}$:
- [x] $\\lambda_1 = 2,\\ \\lambda_2 = 5$
- [ ] $\\lambda_1 = 1,\\ \\lambda_2 = 5$
- [ ] $\\lambda_1 = 2,\\ \\lambda_2 = 0$
- [ ] $\\lambda_1 = -2,\\ \\lambda_2 = -5$
> Giải thích: $A$ là ma trận tam giác dưới nên các giá trị riêng chính là các phần tử trên đường chéo chính: $\\det(A - \\lambda I) = (2 - \\lambda)(5 - \\lambda) = 0 \\Rightarrow \\lambda = 2, 5$.

### Chủ đề: Phương trình vi phân & Xác suất thống kê
## Nghiệm tổng quát của phương trình vi phân cấp 2: $y'' - 3y' + 2y = 0$ là:
- [x] $y = C_1 e^x + C_2 e^{2x}$
- [ ] $y = C_1 e^{-x} + C_2 e^{-2x}$
- [ ] $y = (C_1 + C_2 x)e^x$
- [ ] $y = C_1 \\cos x + C_2 \\sin 2x$
> Giải thích: Phương trình đặc trưng $r^2 - 3r + 2 = 0$ có hai nghiệm phân biệt $r_1 = 1, r_2 = 2$, nên nghiệm tổng quát là $y = C_1 e^x + C_2 e^{2x}$.

## Cho biến ngẫu nhiên $X$ có $E(X) = 3$ và $E(X^2) = 13$. Tính phương sai $Var(X)$:
>> Đáp án: 4
> Giải thích: Áp dụng công thức $Var(X) = E(X^2) - [E(X)]^2 = 13 - 3^2 = 13 - 9 = 4$.
`,
  },
  {
    id: 'sample-tieng-anh-cap-1-2-3',
    isSample: true,
    createdAt: '2026-01-03T00:00:00.000Z',
    markdown: `#mon: tieng-anh
#cap: cap-2
#title: Tiếng Anh Cấp 1–2–3: Thì, Câu điều kiện, Phrasal Verbs & Sắp xếp câu
#chu-de: Ngữ pháp trọng tâm

### Chủ đề: 12 Thì cơ bản
## Chia động từ trong ngoặc (Hiện tại hoàn thành):
She {{has lived|live - ngôi thứ 3 số ít}} in Hanoi since 2018.
> Giải thích: Dấu hiệu **since + mốc thời gian** dùng thì Hiện tại hoàn thành ($S + has/have + V_3/ed$). Chủ ngữ *She* đi với *has lived*.

## Yesterday, while I was reading a book, the phone ______.
- [ ] rings
- [x] rang
- [ ] is ringing
- [ ] has rung
> Giải thích: Hành động đang diễn ra (*was reading* - Quá khứ tiếp diễn) thì hành động khác xen vào dùng Quá khứ đơn (*rang*).

### Chủ đề: Câu điều kiện
## If it ______ tomorrow, we will cancel the picnic.
- [x] rains
- [ ] rained
- [ ] will rain
- [ ] would rain
> Giải thích: Câu điều kiện loại 1 diễn tả sự việc có thật ở tương lai: $If + S + V_{(s/es)}, S + will + V_0$.

### Chủ đề: Phrasal Verbs
## Điền cụm động từ mang nghĩa "từ bỏ":
Don't {{give up|g_v_ u_}} on your dreams even when it gets hard! /ɡɪv ʌp/
> Giải thích: **give up** /ɡɪv ʌp/ (phr.v): từ bỏ. Các cụm hay nhầm: *give in* (nhượng bộ), *give away* (cho đi/tiết lộ).

### Chủ đề: Sắp xếp câu (Sentence Scramble)
## Sắp xếp các từ sau thành câu hoàn chỉnh (Thì Hiện tại hoàn thành tiếp diễn):
[scramble: I / have / been / studying / English / for / three / years]
> Giải thích: Cấu trúc Hiện tại hoàn thành tiếp diễn: *I have been studying English for three years.* nhấn mạnh tính liên tục của hành động.

## Sắp xếp thành câu hỏi giao tiếp lịch sự:
[scramble: Could / you / tell / me / where / the / library / is]
> Giải thích: Câu hỏi gián tiếp: *Could you tell me + Wh-word + S + V?* (không đảo trợ động từ ở mệnh đề sau).
`,
  },
  {
    id: 'sample-tieng-anh-dai-hoc',
    isSample: true,
    createdAt: '2026-01-04T00:00:00.000Z',
    markdown: `#mon: tieng-anh
#cap: dai-hoc
#title: Tiếng Anh Đại học & Học thuật: AWL, Collocations & Đảo ngữ
#chu-de: Academic English & IELTS

### Chủ đề: Academic Word List (AWL)
## Chọn từ đồng nghĩa học thuật với "important / essential" /ˈkruː.ʃəl/:
The new policy plays a {{crucial|c_u_i_l}} role in reducing carbon emissions.
> Giải thích: **crucial** /ˈkruː.ʃəl/ (adj): tối quan trọng, mang tính quyết định. Collocation phổ biến: *play a crucial role in*.

## What does the academic verb "mitigate" /ˈmɪt.ɪ.ɡeɪt/ mean?
- [x] To make something less severe, harmful, or painful
- [ ] To exaggerate the negative impact of an event
- [ ] To completely abolish a legal regulation
- [ ] To postpone a decision indefinitely
> Giải thích: **mitigate** /ˈmɪt.ɪ.ɡeɪt/ (v): làm giảm nhẹ, xoa dịu (ví dụ: *mitigate climate change*, *mitigate risks*).

### Chủ đề: Collocations Học thuật
## Chọn động từ kết hợp đúng (Collocation) với "research":
Universities should ______ thorough research before publishing the findings.
- [ ] make
- [x] conduct
- [ ] create
- [ ] invent
> Giải thích: Trong văn phong học thuật, ta dùng **conduct / carry out research** (tiến hành nghiên cứu), không dùng *make research*.

### Chủ đề: Cấu trúc Đảo ngữ (Inversion)
## Hoàn thành câu đảo ngữ với "Not only":
Not only {{did she win|quá khứ đơn - đảo ngữ}} the scholarship, but she also graduated with honors.
> Giải thích: Khi **Not only** đứng đầu câu, mệnh đề theo sau phải đảo ngữ như câu hỏi: *Not only + trợ động từ (did) + S + V_0, but S + also + V*.

## Chọn câu viết đúng ngữ pháp đảo ngữ với "Hardly":
- [x] Hardly had the lecture begun when the power went out.
- [ ] Hardly the lecture had begun when the power went out.
- [ ] Hardly had the lecture begun than the power went out.
- [ ] Hardly did the lecture begun when the power went out.
> Giải thích: Cấu trúc **Hardly + had + S + V3/ed + when + S + V2/ed** (Vừa mới... thì...). Lưu ý *No sooner ... than*, còn *Hardly/Scarcely ... when*.
`,
  },
];
