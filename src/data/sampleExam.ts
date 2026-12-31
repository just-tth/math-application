import type { Exam, UploadedFileInfo } from '../types/exam';

export const SAMPLE_UPLOADED_FILE: UploadedFileInfo = {
  name: 'De_Thi_Thu_Toan_12_THPT_2025_Ma101.pdf',
  size: 486_400,
  type: 'application/pdf',
  isSample: true,
};

export const SAMPLE_EXAM: Exam = {
  meta: {
    id: 'toan-12-thpt-2025-demo',
    title: 'Đề Thi Thử Tốt Nghiệp THPT 2025 — Môn Toán',
    subtitle: 'Cấu trúc 4 phần chuẩn định dạng mới (Demo tương tác)',
    subject: 'Toán học 12',
    grade: 'Lớp 12',
    code: '101',
    durationMinutes: 45,
    totalPoints: 10,
  },
  parts: [
    {
      part: 1,
      roman: 'I',
      title: 'Phần I. Trắc nghiệm nhiều lựa chọn',
      shortTitle: 'Trắc nghiệm 4 lựa chọn',
      description:
        'Thí sinh trả lời từ câu 1 đến câu 4. Mỗi câu hỏi thí sinh chỉ chọn một phương án đúng nhất.',
      scoringRule: '0,50 điểm / câu đúng',
      maxPoints: 2.0,
    },
    {
      part: 2,
      roman: 'II',
      title: 'Phần II. Trắc nghiệm Đúng / Sai',
      shortTitle: 'Đúng / Sai (4 ý)',
      description:
        'Thí sinh trả lời từ câu 5 đến câu 7. Trong mỗi ý a), b), c), d) ở mỗi câu, thí sinh chọn Đúng hoặc Sai.',
      scoringRule:
        'Chuẩn THPT 2025: 1 ý = 0,10đ · 2 ý = 0,25đ · 3 ý = 0,50đ · 4 ý = 1,00đ',
      maxPoints: 3.0,
    },
    {
      part: 3,
      roman: 'III',
      title: 'Phần III. Trắc nghiệm trả lời ngắn',
      shortTitle: 'Trả lời ngắn',
      description:
        'Thí sinh trả lời từ câu 8 đến câu 10. Nhập kết quả bằng số (hỗ trợ cả dấu phẩy và dấu chấm thập phân).',
      scoringRule: '1,00 điểm / câu đúng',
      maxPoints: 3.0,
    },
    {
      part: 4,
      roman: 'IV',
      title: 'Phần IV. Kéo thả (Điền khuyết & Ghép cặp)',
      shortTitle: 'Kéo thả tương tác',
      description:
        'Thí sinh trả lời câu 11 và câu 12 bằng cách kéo thả hoặc chạm chọn thẻ biểu thức vào ô tương ứng.',
      scoringRule: '0,25 điểm / mỗi vị trí đúng (tối đa 1,00đ / câu)',
      maxPoints: 2.0,
    },
  ],
  questions: [
    // ==================== PHẦN I: TRẮC NGHIỆM 4 LỰA CHỌN (4 × 0.50 = 2.00đ) ====================
    {
      id: 'q1',
      number: 1,
      part: 1,
      type: 'mcq',
      points: 0.5,
      prompt: String.raw`Cho hàm số $y = x^3 - 3x^2 - 9x + 5$. Điểm cực tiểu của hàm số đã cho là:`,
      options: [
        { key: 'A', text: String.raw`$x = -1$` },
        { key: 'B', text: String.raw`$x = 3$` },
        { key: 'C', text: String.raw`$x = -22$` },
        { key: 'D', text: String.raw`$x = 1$` },
      ],
      correctOption: 'B',
      explanation: String.raw`Ta có $y' = 3x^2 - 6x - 9 = 3(x + 1)(x - 3)$. Giải $y' = 0 \Leftrightarrow x = -1$ hoặc $x = 3$. Vì $y'' = 6x - 6$ nên $y''(3) = 12 > 0$ (và $y'$ đổi dấu từ âm sang dương qua $x = 3$). Do đó, điểm cực tiểu của hàm số là $x = 3$.`,
    },
    {
      id: 'q2',
      number: 2,
      part: 1,
      type: 'mcq',
      points: 0.5,
      prompt: String.raw`Tính tích phân $$I = \int_{0}^{2} \left(3x^2 - 2x + 1\right)\,\mathrm{d}x.$$`,
      options: [
        { key: 'A', text: String.raw`$I = 4$` },
        { key: 'B', text: String.raw`$I = 5$` },
        { key: 'C', text: String.raw`$I = 6$` },
        { key: 'D', text: String.raw`$I = 8$` },
      ],
      correctOption: 'C',
      explanation: String.raw`Ta có $I = \left.\left(x^3 - x^2 + x\right)\right|_{0}^{2} = (2^3 - 2^2 + 2) - (0^3 - 0^2 + 0) = 8 - 4 + 2 = 6$.`,
    },
    {
      id: 'q3',
      number: 3,
      part: 1,
      type: 'mcq',
      points: 0.5,
      prompt: String.raw`Trong không gian $Oxyz$, cho mặt phẳng $(P): 2x - y + 2z - 6 = 0$ và điểm $M(3;\, -2;\, 2)$. Khoảng cách từ điểm $M$ đến mặt phẳng $(P)$ bằng:`,
      options: [
        { key: 'A', text: String.raw`$2$` },
        { key: 'B', text: String.raw`$\dfrac{2}{3}$` },
        { key: 'C', text: String.raw`$4$` },
        { key: 'D', text: String.raw`$6$` },
      ],
      correctOption: 'A',
      explanation: String.raw`Áp dụng công thức khoảng cách từ điểm đến mặt phẳng: $$d\big(M, (P)\big) = \dfrac{|2 \cdot 3 - (-2) + 2 \cdot 2 - 6|}{\sqrt{2^2 + (-1)^2 + 2^2}} = \dfrac{|6 + 2 + 4 - 6|}{\sqrt{9}} = \dfrac{6}{3} = 2.$$`,
    },
    {
      id: 'q4',
      number: 4,
      part: 1,
      type: 'mcq',
      points: 0.5,
      prompt: String.raw`Tập nghiệm của bất phương trình $\log_{2}(x - 1) < 3$ là:`,
      options: [
        { key: 'A', text: String.raw`$(-\infty;\, 9)$` },
        { key: 'B', text: String.raw`$(1;\, 7)$` },
        { key: 'C', text: String.raw`$(1;\, 10)$` },
        { key: 'D', text: String.raw`$(1;\, 9)$` },
      ],
      correctOption: 'D',
      explanation: String.raw`Điều kiện xác định: $x - 1 > 0 \Leftrightarrow x > 1$. Vì cơ số $2 > 1$, bất phương trình tương đương $x - 1 < 2^3 \Leftrightarrow x - 1 < 8 \Leftrightarrow x < 9$. Kết hợp với điều kiện $x > 1$, ta được tập nghiệm $S = (1;\, 9)$.`,
    },

    // ==================== PHẦN II: ĐÚNG / SAI THEO CỘT (3 × 1.00 = 3.00đ) ====================
    {
      id: 'q5',
      number: 5,
      part: 2,
      type: 'true_false',
      points: 1.0,
      prompt: String.raw`Cho hàm số $f(x) = x^3 - 3x + 2$ có đồ thị $(C)$. Xét tính đúng sai của các mệnh đề sau:`,
      statements: [
        {
          key: 'a',
          text: String.raw`Đạo hàm của hàm số là $f'(x) = 3x^2 - 3$.`,
          correct: true,
        },
        {
          key: 'b',
          text: String.raw`Hàm số đồng biến trên khoảng $(-1;\, 1)$.`,
          correct: false,
        },
        {
          key: 'c',
          text: String.raw`Giá trị lớn nhất của hàm số $f(x)$ trên đoạn $[0;\, 2]$ bằng $4$.`,
          correct: true,
        },
        {
          key: 'd',
          text: String.raw`Tiếp tuyến của đồ thị $(C)$ tại điểm $M(0;\, 2)$ có hệ số góc bằng $3$.`,
          correct: false,
        },
      ],
      explanation: String.raw`(a) Đúng: $f'(x) = 3x^2 - 3$. (b) Sai: trên khoảng $(-1;\, 1)$, ta có $f'(x) = 3(x^2 - 1) < 0$ nên hàm số nghịch biến. (c) Đúng: $f'(x) = 0 \Leftrightarrow x = \pm 1$; trên $[0;\, 2]$ có $x = 1 \in (0;\, 2)$ với $f(0) = 2$, $f(1) = 0$, $f(2) = 4$, suy ra $\max_{[0;\,2]} f(x) = 4$. (d) Sai: hệ số góc tiếp tuyến tại $M(0;\, 2)$ là $f'(0) = -3 \ne 3$.`,
    },
    {
      id: 'q6',
      number: 6,
      part: 2,
      type: 'true_false',
      points: 1.0,
      prompt: String.raw`Cho hàm số $g(x) = 2x + e^x$ liên tục trên $\mathbb{R}$. Xét tính đúng sai của các mệnh đề sau:`,
      statements: [
        {
          key: 'a',
          text: String.raw`Hàm số $G(x) = x^2 + e^x$ là một nguyên hàm của hàm số $g(x)$ trên $\mathbb{R}$.`,
          correct: true,
        },
        {
          key: 'b',
          text: String.raw`Nếu $F(x)$ là nguyên hàm của $g(x)$ thỏa mãn $F(0) = 2$ thì $F(1) = e + 1$.`,
          correct: false,
        },
        {
          key: 'c',
          text: String.raw`Giá trị tích phân $\displaystyle\int_{0}^{1} g(x)\,\mathrm{d}x$ bằng $e$.`,
          correct: true,
        },
        {
          key: 'd',
          text: String.raw`Diện tích hình phẳng giới hạn bởi đồ thị $y = g(x)$, trục hoành và hai đường thẳng $x = 0$, $x = 1$ bằng $e$.`,
          correct: true,
        },
      ],
      explanation: String.raw`(a) Đúng: $G'(x) = (x^2 + e^x)' = 2x + e^x = g(x)$ với mọi $x \in \mathbb{R}$. (b) Sai: $F(x) = x^2 + e^x + C$; từ $F(0) = 1 + C = 2 \Rightarrow C = 1$, suy ra $F(1) = 1 + e + 1 = e + 2 \ne e + 1$. (c) Đúng: $\int_{0}^{1} (2x + e^x)\,\mathrm{d}x = \left.(x^2 + e^x)\right|_{0}^{1} = (1 + e) - (0 + 1) = e$. (d) Đúng: vì $g(x) = 2x + e^x > 0$ với mọi $x \in [0;\, 1]$, nên diện tích cần tìm là $S = \int_{0}^{1} |g(x)|\,\mathrm{d}x = \int_{0}^{1} g(x)\,\mathrm{d}x = e$.`,
    },
    {
      id: 'q7',
      number: 7,
      part: 2,
      type: 'true_false',
      points: 1.0,
      prompt: String.raw`Trong không gian $Oxyz$, cho hai điểm $A(1;\, 2;\, 0)$, $B(3;\, -2;\, 4)$ và mặt cầu $(S): (x - 2)^2 + y^2 + (z - 2)^2 = 9$. Xét tính đúng sai của các mệnh đề sau:`,
      statements: [
        {
          key: 'a',
          text: String.raw`Mặt cầu $(S)$ có tâm $I(2;\, 0;\, 2)$ và bán kính $R = 9$.`,
          correct: false,
        },
        {
          key: 'b',
          text: String.raw`Đoạn thẳng $AB$ là một đường kính của mặt cầu $(S)$.`,
          correct: true,
        },
        {
          key: 'c',
          text: String.raw`Một vectơ chỉ phương của đường thẳng $AB$ là $\vec{u} = (1;\, -2;\, 2)$.`,
          correct: true,
        },
        {
          key: 'd',
          text: String.raw`Gốc tọa độ $O(0;\, 0;\, 0)$ nằm ngoài mặt cầu $(S)$.`,
          correct: false,
        },
      ],
      explanation: String.raw`(a) Sai: mặt cầu $(S)$ có tâm $I(2;\, 0;\, 2)$ và bán kính $R = \sqrt{9} = 3 \ne 9$. (b) Đúng: trung điểm của $AB$ là $I(2;\, 0;\, 2)$ trùng với tâm $(S)$ và $AB = \sqrt{(3 - 1)^2 + (-2 - 2)^2 + (4 - 0)^2} = \sqrt{4 + 16 + 16} = 6 = 2R$, nên $AB$ là một đường kính của $(S)$. (c) Đúng: $\overrightarrow{AB} = (2;\, -4;\, 4) = 2(1;\, -2;\, 2) = 2\vec{u}$, nên $\vec{u}$ là một vectơ chỉ phương của đường thẳng $AB$. (d) Sai: $OI = \sqrt{2^2 + 0^2 + 2^2} = 2\sqrt{2} < 3 = R$, nên gốc tọa độ $O$ nằm bên trong mặt cầu $(S)$.`,
    },

    // ==================== PHẦN III: TRẢ LỜI NGẮN (3 × 1.00 = 3.00đ) ====================
    {
      id: 'q8',
      number: 8,
      part: 3,
      type: 'short_answer',
      points: 1.0,
      prompt: String.raw`Biết $\displaystyle\int_{0}^{2} (2x + m)\,\mathrm{d}x = 9$, với $m$ là tham số thực. Tìm giá trị của $m$ (viết kết quả dưới dạng số thập phân).`,
      acceptedAnswers: ['2.5'],
      displayAnswer: '2,5',
      placeholder: 'VD: 2,5 hoặc 2.5',
      explanation: String.raw`Ta có $\int_{0}^{2} (2x + m)\,\mathrm{d}x = \left.(x^2 + mx)\right|_{0}^{2} = 4 + 2m$. Theo đề bài, $4 + 2m = 9 \Leftrightarrow 2m = 5 \Leftrightarrow m = \dfrac{5}{2} = 2{,}5$.`,
    },
    {
      id: 'q9',
      number: 9,
      part: 3,
      type: 'short_answer',
      points: 1.0,
      prompt: String.raw`Một nhà máy có hai dây chuyền sản xuất $A$ và $B$. Dây chuyền $A$ sản xuất $60\%$ tổng số sản phẩm với tỉ lệ đạt chuẩn là $95\%$; dây chuyền $B$ sản xuất $40\%$ tổng số sản phẩm với tỉ lệ đạt chuẩn là $90\%$. Chọn ngẫu nhiên một sản phẩm của nhà máy. Tính xác suất để sản phẩm đó đạt chuẩn (viết dưới dạng số thập phân).`,
      acceptedAnswers: ['0.93'],
      displayAnswer: '0,93',
      placeholder: 'VD: 0,93 hoặc 0.93',
      explanation: String.raw`Gọi $H$ là biến cố sản phẩm được chọn đạt chuẩn. Áp dụng công thức xác suất toàn phần: $$P(H) = P(A)\cdot P(H \mid A) + P(B)\cdot P(H \mid B) = 0{,}6 \cdot 0{,}95 + 0{,}4 \cdot 0{,}90 = 0{,}57 + 0{,}36 = 0{,}93.$$`,
    },
    {
      id: 'q10',
      number: 10,
      part: 3,
      type: 'short_answer',
      points: 1.0,
      prompt: String.raw`Một bác nông dân dùng $40\,\mathrm{m}$ lưới rào để rào một mảnh vườn hình chữ nhật sát một bức tường thẳng có sẵn (không cần rào cạnh giáp tường). Diện tích lớn nhất của mảnh vườn có thể rào được là bao nhiêu $\mathrm{m}^2$?`,
      acceptedAnswers: ['200'],
      displayAnswer: '200',
      placeholder: 'Nhập diện tích',
      unit: 'm²',
      explanation: String.raw`Gọi $x\,(\mathrm{m})$ là độ dài mỗi cạnh vuông góc với tường ($0 < x < 20$). Cạnh song song với tường có độ dài $40 - 2x\,(\mathrm{m})$. Diện tích mảnh vườn là $S(x) = x(40 - 2x) = -2x^2 + 40x$. Ta có $S'(x) = -4x + 40 = 0 \Leftrightarrow x = 10 \in (0;\, 20)$ và $S''(x) = -4 < 0$. Vậy diện tích lớn nhất là $S_{\max} = S(10) = 10 \cdot 20 = 200\,(\mathrm{m}^2)$.`,
    },

    // ==================== PHẦN IV: KÉO THẢ (2 × 1.00 = 2.00đ) ====================
    {
      id: 'q11',
      number: 11,
      part: 4,
      type: 'drag_drop',
      mode: 'blank',
      points: 1.0,
      prompt: String.raw`Cho hàm số $y = \dfrac{2x - 1}{x + 1}$ có đồ thị $(C)$. Kéo thả các thẻ phù hợp vào từng ô trống để hoàn thành các nhận xét sau:`,
      chips: [
        { id: 'q11-c1', label: String.raw`$x = -1$` },
        { id: 'q11-c2', label: String.raw`$\dfrac{3}{(x + 1)^2}$` },
        { id: 'q11-c3', label: String.raw`$y = -1$` },
        { id: 'q11-c4', label: String.raw`$\mathbb{R} \setminus \{-1\}$` },
        { id: 'q11-c5', label: String.raw`$y = 2$` },
      ],
      slots: [
        {
          id: 'q11-s1',
          prompt: String.raw`Tập xác định của hàm số là $D =$`,
          afterText: '.',
          correctChipId: 'q11-c4',
        },
        {
          id: 'q11-s2',
          prompt: String.raw`Đạo hàm của hàm số là $y' =$`,
          afterText: ', nên hàm số đồng biến trên từng khoảng xác định.',
          correctChipId: 'q11-c2',
        },
        {
          id: 'q11-s3',
          prompt: String.raw`Đồ thị $(C)$ có đường tiệm cận đứng là`,
          afterText: '.',
          correctChipId: 'q11-c1',
        },
        {
          id: 'q11-s4',
          prompt: String.raw`Đồ thị $(C)$ có đường tiệm cận ngang là`,
          afterText: '.',
          correctChipId: 'q11-c5',
        },
      ],
      explanation: String.raw`Hàm số $y = \dfrac{2x - 1}{x + 1}$ xác định khi $x + 1 \ne 0 \Leftrightarrow x \ne -1$, nên $D = \mathbb{R} \setminus \{-1\}$. Đạo hàm $y' = \dfrac{2 \cdot 1 - (-1) \cdot 1}{(x + 1)^2} = \dfrac{3}{(x + 1)^2} > 0$ với mọi $x \in D$. Vì $\lim_{x \to -1^+} y = -\infty$ nên tiệm cận đứng là $x = -1$; vì $\lim_{x \to \pm\infty} y = 2$ nên tiệm cận ngang là $y = 2$. Thẻ nhiễu là $y = -1$.`,
    },
    {
      id: 'q12',
      number: 12,
      part: 4,
      type: 'drag_drop',
      mode: 'match',
      points: 1.0,
      prompt: String.raw`Kéo thả mỗi họ nguyên hàm (với $C \in \mathbb{R}$) vào đúng hàm số $f(x)$ tương ứng:`,
      chips: [
        { id: 'q12-c1', label: String.raw`$\dfrac{1}{2}\sin 2x + C$` },
        { id: 'q12-c2', label: String.raw`$-\cos x + C$` },
        { id: 'q12-c3', label: String.raw`$\ln|x| + C$` },
        { id: 'q12-c4', label: String.raw`$\dfrac{1}{2}e^{2x} + C$` },
        { id: 'q12-c5', label: String.raw`$-2\sin 2x + C$` },
      ],
      slots: [
        {
          id: 'q12-s1',
          prompt: String.raw`$f_1(x) = \sin x$`,
          correctChipId: 'q12-c2',
        },
        {
          id: 'q12-s2',
          prompt: String.raw`$f_2(x) = \cos 2x$`,
          correctChipId: 'q12-c1',
        },
        {
          id: 'q12-s3',
          prompt: String.raw`$f_3(x) = e^{2x}$`,
          correctChipId: 'q12-c4',
        },
        {
          id: 'q12-s4',
          prompt: String.raw`$f_4(x) = \dfrac{1}{x}\ (x \ne 0)$`,
          correctChipId: 'q12-c3',
        },
      ],
      explanation: String.raw`Kiểm tra bằng đạo hàm: $(-\cos x + C)' = \sin x$; $\left(\dfrac{1}{2}\sin 2x + C\right)' = \cos 2x$; $\left(\dfrac{1}{2}e^{2x} + C\right)' = e^{2x}$; $(\ln|x| + C)' = \dfrac{1}{x}$ với $x \ne 0$. Thẻ nhiễu $-2\sin 2x + C$ có đạo hàm bằng $-4\cos 2x$.`,
    },
  ],
};
