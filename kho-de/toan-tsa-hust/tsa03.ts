import type { Exam } from '../../src/types/exam';

export const TSA_EXAM_03: Exam = {
  meta: {
    id: 'tsa-2026-03',
    examType: 'tsa',
    scoringMode: 'tsa_all_or_nothing',
    timeLocked: true,
    organization: 'ĐHBK Hà Nội (HUST)',
    officialQuestionCount: 40,
    title: 'Đề Thi Đánh Giá Tư Duy (TSA) — Đề số 03',
    subtitle: 'Đề chuẩn 40 câu / 60 phút · Phần Tư duy Toán học · Đợt 1 – Kíp 3',
    subject: 'Tư duy Toán học (TSA)',
    grade: 'ĐHBK Hà Nội',
    code: 'TSA-2026-03',
    durationMinutes: 60,
    totalPoints: 40,
    sourceTag: 'Kho đề Dạy Thêm · bo-de-toan-thpt-tsa',
    sessionLabel: 'Đợt 1 – Kíp 3',
    setNumber: 3,
    sourcePdfName: 'De_TSA_03.pdf',
    answerPdfName: 'Huong_Dan_Giai_TSA_03.pdf',
  },
  parts: [
    {
      part: 1,
      roman: 'I',
      title: 'Phần Tư duy Toán học (TSA)',
      shortTitle: 'Tư duy Toán học',
      description:
        'Đề chuẩn 40 câu hỏi liên tục trong 60 phút, trộn đa dạng các dạng câu hỏi thi máy của ĐHBK Hà Nội.',
      scoringRule:
        '1,00 điểm / câu · Quy chế TSA: Đúng toàn bộ các ý trong câu mới được tính điểm (All-or-Nothing)',
      maxPoints: 40,
    },
  ],
  questions: [
    // Câu 1 — Drag & Drop (Blank) + TableVisual
    {
      id: 'tsa03-q1',
      number: 1,
      part: 1,
      type: 'drag_drop',
      mode: 'blank',
      points: 1,
      prompt: String.raw`Kéo số ở các ô vuông thả vào vị trí thích hợp: Khảo sát quãng đường tập chạy bộ trong tuần ($\mathrm{km}$) của một nhóm thành viên câu lạc bộ thể thao thu được bảng số liệu ghép nhóm dưới đây. Cỡ mẫu của cuộc khảo sát là (1) và số trung bình cộng của mẫu số liệu ghép nhóm là (2) $\mathrm{km}$.`,
      visual: {
        kind: 'table',
        headers: [
          'Quãng đường (km)',
          String.raw`$[20;\, 24)$`,
          String.raw`$[24;\, 28)$`,
          String.raw`$[28;\, 32)$`,
          String.raw`$[32;\, 36)$`,
        ],
        rows: [
          [
            'Số thành viên',
            String.raw`$5$`,
            String.raw`$15$`,
            String.raw`$12$`,
            String.raw`$8$`,
          ],
        ],
        caption: String.raw`Bảng số liệu ghép nhóm quãng đường tập chạy bộ trong tuần ($\mathrm{km}$)`,
      },
      chips: [
        { id: 'tsa03-q1-c1', label: String.raw`$26{,}8$` },
        { id: 'tsa03-q1-c2', label: String.raw`$16$` },
        { id: 'tsa03-q1-c3', label: String.raw`$40$` },
        { id: 'tsa03-q1-c4', label: String.raw`$28{,}3$` },
        { id: 'tsa03-q1-c5', label: String.raw`$29{,}5$` },
        { id: 'tsa03-q1-c6', label: String.raw`$44$` },
      ],
      slots: [
        {
          id: 'tsa03-q1-s1',
          prompt: 'Cỡ mẫu của cuộc khảo sát là',
          afterText: '.',
          correctChipId: 'tsa03-q1-c3',
        },
        {
          id: 'tsa03-q1-s2',
          prompt: 'Số trung bình cộng của mẫu số liệu ghép nhóm là',
          afterText: String.raw`$\mathrm{km}$.`,
          correctChipId: 'tsa03-q1-c4',
        },
      ],
      explanation: String.raw`Cỡ mẫu là $n = 5 + 15 + 12 + 8 = 40$. Giá trị đại diện của các nhóm lần lượt là $22,\, 26,\, 30,\, 34$. Số trung bình cộng của mẫu số liệu ghép nhóm là $\bar{x} = \dfrac{22 \cdot 5 + 26 \cdot 15 + 30 \cdot 12 + 34 \cdot 8}{40} = \dfrac{1132}{40} = 28{,}3\ \mathrm{km}$. Vậy (1) là $40$ và (2) là $28{,}3$.`,
    },

    // Câu 2 — True/False (3 statements)
    {
      id: 'tsa03-q2',
      number: 2,
      part: 1,
      type: 'true_false',
      labelStyle: 'number',
      points: 1,
      prompt: String.raw`Một vật nhỏ dao động điều hòa dọc theo trục $Ox$ với phương trình li độ $x(t) = 5\cos(4\pi t)\ (\mathrm{cm})$, trong đó $t$ tính bằng giây ($t \ge 0$). Xét tính đúng/sai của các phát biểu sau:`,
      statements: [
        {
          key: '1',
          text: String.raw`Biên độ dao động của vật bằng $5\ \mathrm{cm}$.`,
          correct: true,
        },
        {
          key: '2',
          text: String.raw`Chu kỳ tuần hoàn của hàm li độ $x(t)$ là $T = 0{,}5$ giây.`,
          correct: true,
        },
        {
          key: '3',
          text: String.raw`Tốc độ cực đại $|x'(t)|_{\max}$ của vật bằng $20\pi\ (\mathrm{cm/s})$.`,
          correct: true,
        },
      ],
      explanation: String.raw`Từ phương trình $x(t) = 5\cos(4\pi t)$: (1) Đúng: biên độ $A = 5\ \mathrm{cm}$. (2) Đúng: tần số góc $\omega = 4\pi$ nên chu kỳ $T = \dfrac{2\pi}{\omega} = \dfrac{2\pi}{4\pi} = 0{,}5$ giây. (3) Đúng: vận tốc $v(t) = x'(t) = -20\pi\sin(4\pi t)$, suy ra tốc độ cực đại $|x'(t)|_{\max} = \omega A = 20\pi\ \mathrm{cm/s}$.`,
    },

    // Câu 3 — True/False (4 statements)
    {
      id: 'tsa03-q3',
      number: 3,
      part: 1,
      type: 'true_false',
      labelStyle: 'number',
      points: 1,
      prompt: 'Trong hình học không gian, mỗi phát biểu sau đây là đúng hay sai?',
      statements: [
        {
          key: '1',
          text: 'Hai đường thẳng phân biệt cùng vuông góc với một mặt phẳng thì song song với nhau.',
          correct: true,
        },
        {
          key: '2',
          text: 'Hai đường thẳng phân biệt cùng song song với một mặt phẳng thì song song với nhau.',
          correct: false,
        },
        {
          key: '3',
          text: 'Hai đường thẳng chéo nhau thì không có điểm chung.',
          correct: true,
        },
        {
          key: '4',
          text: 'Hai đường thẳng song song thì đồng phẳng.',
          correct: true,
        },
      ],
      explanation:
        '(1) Đúng: tính chất chuẩn của quan hệ vuông góc giữa đường thẳng và mặt phẳng. (2) Sai: hai đường thẳng phân biệt cùng song song với một mặt phẳng có thể song song, cắt nhau hoặc chéo nhau. (3) Đúng: hai đường thẳng chéo nhau không đồng phẳng nên không có điểm chung. (4) Đúng: theo định nghĩa, hai đường thẳng song song cùng nằm trong một mặt phẳng và không có điểm chung.',
    },

    // Câu 4 — True/False (3 statements)
    {
      id: 'tsa03-q4',
      number: 4,
      part: 1,
      type: 'true_false',
      labelStyle: 'number',
      points: 1,
      prompt: String.raw`Xét các số tự nhiên có bốn chữ số dạng $N = \overline{4a7b}$ đồng thời chia hết cho cả $5$ và $9$, cùng số tự nhiên $M = 7^{913}$. Xác định tính đúng/sai của các mệnh đề sau:`,
      statements: [
        {
          key: '1',
          text: String.raw`Chữ số tận cùng $b$ bắt buộc phải bằng $0$.`,
          correct: false,
        },
        {
          key: '2',
          text: String.raw`Nếu $N$ là số chẵn thì chữ số $a$ bằng $6$.`,
          correct: false,
        },
        {
          key: '3',
          text: String.raw`Chữ số tận cùng của $M = 7^{913}$ là chữ số $3$.`,
          correct: false,
        },
      ],
      explanation: String.raw`(1) Sai: số chia hết cho $5$ có chữ số tận cùng $b \in \{0;\, 5\}$; với $b = 5$ và $a = 2$ ta có $N = 4275$ chia hết cho cả $5$ và $9$. (2) Sai: $N$ chẵn và chia hết cho $5$ nên $b = 0$; để $N$ chia hết cho $9$ cần $4 + a + 7 + 0 = 11 + a$ chia hết cho $9$, với $a \in \{0, 1, \dots, 9\}$ suy ra $a = 7 \ne 6$. (3) Sai: ta có $7^4 = 2401 \equiv 1 \pmod{10}$; vì $913 = 4 \cdot 228 + 1$ nên $7^{913} = (7^4)^{228} \cdot 7 \equiv 1 \cdot 7 = 7 \pmod{10}$, vậy chữ số tận cùng của $M$ là $7$.`,
    },

    // Câu 5 — MCQ
    {
      id: 'tsa03-q5',
      number: 5,
      part: 1,
      type: 'mcq',
      points: 1,
      prompt: String.raw`Giới hạn của dãy số nào dưới đây có giá trị bằng $0$?`,
      options: [
        { key: 'A', text: String.raw`$\lim \dfrac{\sqrt{n^3 + 1}}{n}$` },
        { key: 'B', text: String.raw`$\lim \dfrac{5n^2 - 1}{n^2 + 2}$` },
        { key: 'C', text: String.raw`$\lim \dfrac{\sqrt{25n^4 + n^2}}{n^2 + 1}$` },
        { key: 'D', text: String.raw`$\lim \dfrac{\sqrt{5n + 1}}{n - 1}$` },
      ],
      correctOption: 'D',
      explanation: String.raw`Xét từng giới hạn: $\lim \dfrac{\sqrt{n^3 + 1}}{n} = +\infty$; $\lim \dfrac{5n^2 - 1}{n^2 + 2} = 5$; $\lim \dfrac{\sqrt{25n^4 + n^2}}{n^2 + 1} = \sqrt{25} = 5$. Ở đáp án D, bậc của tử $\sqrt{5n + 1}$ là $\dfrac{1}{2}$ nhỏ hơn bậc của mẫu $(n - 1)$ là $1$, nên $\lim \dfrac{\sqrt{5n + 1}}{n - 1} = \lim \dfrac{\sqrt{\frac{5}{n} + \frac{1}{n^2}}}{1 - \frac{1}{n}} = 0$.`,
    },

    // Câu 6 — True/False (3 statements) + DerivativeGraphVisual
    {
      id: 'tsa03-q6',
      number: 6,
      part: 1,
      type: 'true_false',
      labelStyle: 'number',
      points: 1,
      prompt: String.raw`Cho hàm số $y = f(x)$ có đạo hàm liên tục trên $\mathbb{R}$ và đồ thị $y = f'(x)$ cắt trục hoành tại ba điểm phân biệt có hoành độ $-2,\, 0,\, 2$ như hình vẽ. Xét tính đúng/sai của mỗi phát biểu sau:`,
      visual: {
        kind: 'derivative_graph',
        roots: [-2, 0, 2],
        rootLabels: ['-2', '0', '2'],
        startsNegative: true,
        curveLabel: "y = f'(x)",
        caption: String.raw`Đồ thị hàm số $y = f'(x)$ cắt trục hoành tại ba điểm có hoành độ $-2$, $0$, $2$`,
      },
      statements: [
        {
          key: '1',
          text: String.raw`Hàm số $y = f(x)$ có đúng $2$ điểm cực trị.`,
          correct: false,
        },
        {
          key: '2',
          text: String.raw`Hàm số $y = f(x)$ đồng biến trên khoảng $(-2;\, 0)$.`,
          correct: true,
        },
        {
          key: '3',
          text: String.raw`Hàm số đạt cực tiểu tại $x = 2$.`,
          correct: true,
        },
      ],
      explanation: String.raw`Dựa vào đồ thị $y = f'(x)$, ta có bảng dấu của $f'(x)$: âm trên $(-\infty;\, -2)$, dương trên $(-2;\, 0)$, âm trên $(0;\, 2)$ và dương trên $(2;\, +\infty)$. (1) Sai: $f'(x)$ đổi dấu qua cả $3$ nghiệm đơn $-2,\, 0,\, 2$ nên $f(x)$ có đúng $3$ điểm cực trị. (2) Đúng: trên $(-2;\, 0)$ đồ thị $f'(x)$ nằm phía trên trục $Ox$ ($f'(x) > 0$) nên hàm số đồng biến. (3) Đúng: qua $x = 2$, $f'(x)$ đổi dấu từ âm sang dương nên hàm số đạt cực tiểu tại $x = 2$.`,
    },

    // Câu 7 — Short Answer (Single) + PyramidVisual
    {
      id: 'tsa03-q7',
      number: 7,
      part: 1,
      type: 'short_answer',
      points: 1,
      prompt: String.raw`Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình vuông cạnh $6\ \mathrm{cm}$, cạnh bên $SA$ vuông góc với mặt đáy và $SA = 8\ \mathrm{cm}$ (tham khảo hình vẽ). Khoảng cách từ điểm $A$ đến mặt phẳng $(SBC)$ bằng bao nhiêu $\mathrm{cm}$?`,
      visual: {
        kind: 'pyramid',
        baseLabel: 'AB = 6 cm',
        heightLabel: 'SA = 8 cm',
        caption: String.raw`Hình chóp $S.ABCD$ có đáy $ABCD$ là hình vuông cạnh $6\ \mathrm{cm}$ và $SA \perp (ABCD)$, $SA = 8\ \mathrm{cm}$`,
      },
      acceptedAnswers: ['4.8', '4,8', '24/5'],
      displayAnswer: '4,8',
      unit: 'cm',
      placeholder: 'Nhập khoảng cách (VD: 4,8)',
      explanation: String.raw`Kẻ $AH \perp SB$ tại $H$. Vì $BC \perp AB$ (do $ABCD$ là hình vuông) và $BC \perp SA$ (do $SA \perp (ABCD)$) nên $BC \perp (SAB)$, suy ra $BC \perp AH$. Do đó $AH \perp (SBC)$, và $d\big(A,\, (SBC)\big) = AH = \dfrac{SA \cdot AB}{\sqrt{SA^2 + AB^2}} = \dfrac{8 \cdot 6}{\sqrt{8^2 + 6^2}} = \dfrac{48}{10} = 4{,}8\ \mathrm{cm}$.`,
    },

    // Câu 8 — MCQ
    {
      id: 'tsa03-q8',
      number: 8,
      part: 1,
      type: 'mcq',
      points: 1,
      prompt: String.raw`Cho hàm số $f(x)$ xác định, có đạo hàm trên $\mathbb{R}$ và thỏa mãn $f(0) = 2$. Đạo hàm của hàm số $g(x) = f(x) \cdot \sin x$ tại $x = 0$ bằng:`,
      options: [
        { key: 'A', text: String.raw`$1$` },
        { key: 'B', text: String.raw`$2$` },
        { key: 'C', text: String.raw`$4$` },
        { key: 'D', text: String.raw`$0$` },
      ],
      correctOption: 'B',
      explanation: String.raw`Ta có $g'(x) = f'(x)\sin x + f(x)\cos x$. Thay $x = 0$: $g'(0) = f'(0)\sin 0 + f(0)\cos 0 = 0 + 2 \cdot 1 = 2$.`,
    },

    // Câu 9 — Short Answer (Single)
    {
      id: 'tsa03-q9',
      number: 9,
      part: 1,
      type: 'short_answer',
      points: 1,
      prompt: String.raw`Có bao nhiêu cách chia $11$ chiếc kẹo giống hệt nhau cho $4$ em nhỏ sao cho em nào cũng nhận được ít nhất $1$ chiếc kẹo?`,
      acceptedAnswers: ['120'],
      displayAnswer: '120',
      unit: 'cách',
      placeholder: 'Nhập số cách chia',
      explanation: String.raw`Áp dụng bài toán chia kẹo Euler: số cách chia chính là số nghiệm nguyên dương của phương trình $x_1 + x_2 + x_3 + x_4 = 11$, bằng $C_{11 - 1}^{4 - 1} = C_{10}^3 = \dfrac{10 \cdot 9 \cdot 8}{6} = 120$ cách.`,
    },

    // Câu 10 — True/False (3 statements)
    {
      id: 'tsa03-q10',
      number: 10,
      part: 1,
      type: 'true_false',
      labelStyle: 'number',
      points: 1,
      prompt: String.raw`Một quả bóng cao su được thả rơi tự do theo phương thẳng đứng từ độ cao $16\ \mathrm{m}$ xuống mặt sàn phẳng. Sau mỗi lần chạm đất, quả bóng nảy thẳng đứng lên độ cao bằng một nửa độ cao ngay trước đó. Xét tính đúng/sai của các mệnh đề sau:`,
      statements: [
        {
          key: '1',
          text: String.raw`Độ cao cực đại của quả bóng sau lần chạm đất thứ $3$ là $4\ \mathrm{m}$.`,
          correct: false,
        },
        {
          key: '2',
          text: String.raw`Dãy số $(h_n)$ biểu diễn độ cao sau lần chạm đất thứ $n$ ($n \ge 1$) là một cấp số nhân lùi vô hạn có công bội $q = \dfrac{1}{2}$.`,
          correct: true,
        },
        {
          key: '3',
          text: String.raw`Tổng quãng đường quả bóng đã đi được (cả rơi xuống và nảy lên) cho đến khi dừng hẳn bằng $48\ \mathrm{m}$.`,
          correct: true,
        },
      ],
      explanation: String.raw`(1) Sai: độ cao sau lần chạm đất thứ $n$ là $h_n = 16 \cdot \left(\dfrac{1}{2}\right)^n$, với $n = 3$ ta có $h_3 = \dfrac{16}{8} = 2\ \mathrm{m} \ne 4\ \mathrm{m}$. (2) Đúng: $h_{n+1} = \dfrac{1}{2} h_n$ với $|q| = \dfrac{1}{2} < 1$ nên $(h_n)$ là cấp số nhân lùi vô hạn. (3) Đúng: lần đầu quả bóng rơi xuống $16\ \mathrm{m}$, sau mỗi lần nảy lên độ cao $h_n$ bóng đi cả lượt lên và lượt xuống nên tổng quãng đường là $S = 16 + 2(h_1 + h_2 + \dots) = 16 + 2 \cdot \dfrac{8}{1 - \frac{1}{2}} = 16 + 32 = 48\ \mathrm{m}$.`,
    },

    // Câu 11 — True/False (2 statements)
    {
      id: 'tsa03-q11',
      number: 11,
      part: 1,
      type: 'true_false',
      labelStyle: 'number',
      points: 1,
      prompt: String.raw`Cho $a < b$ và hai hàm số $f(x),\, g(x)$ liên tục trên đoạn $[a;\, b]$. Hãy xác định tính đúng, sai của mỗi phát biểu sau:`,
      statements: [
        {
          key: '1',
          text: String.raw`$\displaystyle \int_a^b \left[f(x) \cdot g(x)\right]\,\mathrm{d}x = \left(\int_a^b f(x)\,\mathrm{d}x\right) \cdot \left(\int_a^b g(x)\,\mathrm{d}x\right)$.`,
          correct: false,
        },
        {
          key: '2',
          text: String.raw`$\displaystyle \int_a^b f(x)\,\mathrm{d}x = \int_b^a f(x)\,\mathrm{d}x$ với mọi hàm $f(x)$.`,
          correct: false,
        },
      ],
      explanation: String.raw`(1) Sai: tích phân của một tích nói chung không bằng tích hai tích phân (ví dụ với $[a;\, b] = [0;\, 1]$ và $f(x) = g(x) = x$, vế trái bằng $\dfrac{1}{3}$ còn vế phải bằng $\dfrac{1}{4}$). (2) Sai: khi đổi cận tích phân thì dấu của tích phân đổi chiều: $\displaystyle \int_a^b f(x)\,\mathrm{d}x = -\int_b^a f(x)\,\mathrm{d}x$.`,
    },

    // Câu 12 — MCQ
    {
      id: 'tsa03-q12',
      number: 12,
      part: 1,
      type: 'mcq',
      points: 1,
      prompt: String.raw`Số nghiệm thuộc đoạn $[0;\, 3\pi]$ của phương trình $2\cos 2x - 1 = 0$ là:`,
      options: [
        { key: 'A', text: String.raw`$7$` },
        { key: 'B', text: String.raw`$5$` },
        { key: 'C', text: String.raw`$3$` },
        { key: 'D', text: String.raw`$6$` },
      ],
      correctOption: 'D',
      explanation: String.raw`Ta có $2\cos 2x - 1 = 0 \Leftrightarrow \cos 2x = \dfrac{1}{2} \Leftrightarrow 2x = \pm\dfrac{\pi}{3} + k2\pi \Leftrightarrow x = \pm\dfrac{\pi}{6} + k\pi$ ($k \in \mathbb{Z}$). Trên đoạn $[0;\, 3\pi]$, các nghiệm là $\dfrac{\pi}{6},\, \dfrac{5\pi}{6},\, \dfrac{7\pi}{6},\, \dfrac{11\pi}{6},\, \dfrac{13\pi}{6},\, \dfrac{17\pi}{6}$ — có tất cả $6$ nghiệm.`,
    },

    // Câu 13 — Short Answer (Single)
    {
      id: 'tsa03-q13',
      number: 13,
      part: 1,
      type: 'short_answer',
      points: 1,
      prompt: String.raw`Hệ lịch Can Chi đánh dấu các năm theo chu kỳ kết hợp $10$ Thiên Can và $12$ Địa Chi. Biết năm $1428$ là năm Mậu Thân; hỏi tính từ năm $1429$ đến hết năm $2056$ có tất cả bao nhiêu năm Mậu Thân?`,
      acceptedAnswers: ['10'],
      displayAnswer: '10',
      unit: 'năm',
      placeholder: 'Nhập số năm',
      explanation: String.raw`Chu kỳ lặp lại đồng thời cả Thiên Can ($10$) và Địa Chi ($12$) là $\mathrm{BCNN}(10,\, 12) = 60$ năm. Các năm Mậu Thân trong đoạn $[1429;\, 2056]$ có dạng $1428 + 60k$ với $1 \le k \le \left\lfloor \dfrac{2056 - 1428}{60} \right\rfloor = \left\lfloor \dfrac{628}{60} \right\rfloor = 10$. Vậy có $10$ năm Mậu Thân.`,
    },

    // Câu 14 — Drag & Drop (Blank)
    {
      id: 'tsa03-q14',
      number: 14,
      part: 1,
      type: 'drag_drop',
      mode: 'blank',
      points: 1,
      prompt: String.raw`Kéo số ở các ô vuông thả vào vị trí thích hợp: Cho hàm số $y = \dfrac{3x^2 - 17x + 29}{x - 3}$. Đường tiệm cận xiên của đồ thị có dạng $y = 3x + a$ với $a =$ (1), và tâm đối xứng $I(3;\, y_0)$ có tung độ $y_0 =$ (2).`,
      chips: [
        { id: 'tsa03-q14-c1', label: String.raw`$3$` },
        { id: 'tsa03-q14-c2', label: String.raw`$1$` },
        { id: 'tsa03-q14-c3', label: String.raw`$-8$` },
        { id: 'tsa03-q14-c4', label: String.raw`$-17$` },
        { id: 'tsa03-q14-c5', label: String.raw`$8$` },
      ],
      slots: [
        {
          id: 'tsa03-q14-s1',
          prompt: String.raw`Đường tiệm cận xiên có dạng $y = 3x + a$ với $a =$`,
          afterText: '.',
          correctChipId: 'tsa03-q14-c3',
        },
        {
          id: 'tsa03-q14-s2',
          prompt: String.raw`Tâm đối xứng $I(3;\, y_0)$ của đồ thị có tung độ $y_0 =$`,
          afterText: '.',
          correctChipId: 'tsa03-q14-c2',
        },
      ],
      explanation: String.raw`Chia đa thức ta được $y = \dfrac{(x - 3)(3x - 8) + 5}{x - 3} = 3x - 8 + \dfrac{5}{x - 3}$. Suy ra đường tiệm cận xiên là $y = 3x - 8$, nên $a = -8$. Tâm đối xứng là giao điểm của tiệm cận đứng $x = 3$ và tiệm cận xiên $y = 3x - 8$: thay $x = 3$ được $y_0 = 3 \cdot 3 - 8 = 1$.`,
    },

    // Câu 15 — Drag & Drop (Blank) + GridVisual
    {
      id: 'tsa03-q15',
      number: 15,
      part: 1,
      type: 'drag_drop',
      mode: 'blank',
      points: 1,
      prompt: String.raw`Kéo số ở các ô vuông thả vào vị trí thích hợp: (i) Trên lưới ô vuông kích thước $4 \times 4$ (gồm $4$ cột và $4$ hàng ô vuông đơn vị như hình vẽ), có tất cả (1) hình chữ nhật (tính cả hình vuông) được tạo thành từ các đường kẻ của lưới; (ii) Tích $P = 1 \times 2 \times 3 \times \dots \times 25$ kết thúc bằng (2) chữ số $0$ tận cùng liên tiếp.`,
      visual: {
        kind: 'grid',
        cols: 4,
        rows: 4,
        caption: String.raw`Lưới ô vuông kích thước $4 \times 4$ gồm $4$ cột và $4$ hàng ô vuông đơn vị`,
      },
      chips: [
        { id: 'tsa03-q15-c1', label: String.raw`$6$` },
        { id: 'tsa03-q15-c2', label: String.raw`$100$` },
        { id: 'tsa03-q15-c3', label: String.raw`$16$` },
        { id: 'tsa03-q15-c4', label: String.raw`$5$` },
        { id: 'tsa03-q15-c5', label: String.raw`$96$` },
      ],
      slots: [
        {
          id: 'tsa03-q15-s1',
          prompt: String.raw`(i) Trên lưới ô vuông $4 \times 4$, số hình chữ nhật (tính cả hình vuông) là`,
          afterText: '.',
          correctChipId: 'tsa03-q15-c2',
        },
        {
          id: 'tsa03-q15-s2',
          prompt: String.raw`(ii) Tích $P = 25!$ kết thúc bằng`,
          afterText: String.raw`chữ số $0$ tận cùng liên tiếp.`,
          correctChipId: 'tsa03-q15-c1',
        },
      ],
      explanation: String.raw`(i) Lưới $4 \times 4$ có $5$ đường dọc và $5$ đường ngang; chọn $2$ đường dọc và $2$ đường ngang tạo thành duy nhất $1$ hình chữ nhật nên số hình chữ nhật là $C_5^2 \cdot C_5^2 = 10 \cdot 10 = 100$. (ii) Số chữ số $0$ tận cùng liên tiếp của $25!$ bằng số mũ của $5$ trong phân tích thừa số nguyên tố của $25!$: $\left\lfloor \dfrac{25}{5} \right\rfloor + \left\lfloor \dfrac{25}{25} \right\rfloor = 5 + 1 = 6$.`,
    },

    // Câu 16 — Short Answer (Multi-blank)
    {
      id: 'tsa03-q16',
      number: 16,
      part: 1,
      type: 'short_answer',
      points: 1,
      prompt: String.raw`Điền số nguyên thích hợp vào các chỗ trống: Cho hàm số $y = x^3 - 3x + 8$ trên đoạn $[0;\, 2]$. Giá trị lớn nhất của hàm số trên đoạn đã cho là (1) và giá trị nhỏ nhất là (2).`,
      acceptedAnswers: [],
      blanks: [
        {
          id: '1',
          label: '(1) Giá trị lớn nhất trên [0; 2]',
          acceptedAnswers: ['10'],
          displayAnswer: '10',
          placeholder: 'Nhập GTLN',
        },
        {
          id: '2',
          label: '(2) Giá trị nhỏ nhất trên [0; 2]',
          acceptedAnswers: ['6'],
          displayAnswer: '6',
          placeholder: 'Nhập GTNN',
        },
      ],
      explanation: String.raw`Ta có $y' = 3x^2 - 3 = 0 \Leftrightarrow x = 1 \in [0;\, 2]$ (loại $x = -1$). Tính giá trị hàm số tại các điểm tới hạn và đầu mút: $y(0) = 8$, $y(1) = 6$, $y(2) = 10$. Vậy $\max_{[0;\, 2]} y = 10$ và $\min_{[0;\, 2]} y = 6$.`,
    },

    // Câu 17 — MCQ
    {
      id: 'tsa03-q17',
      number: 17,
      part: 1,
      type: 'mcq',
      points: 1,
      prompt: String.raw`Cho hàm số $f(x) = x^3 - 12x$. Số điểm cực trị của hàm số $g(x) = |f(x)|$ bằng:`,
      options: [
        { key: 'A', text: String.raw`$3$` },
        { key: 'B', text: String.raw`$2$` },
        { key: 'C', text: String.raw`$4$` },
        { key: 'D', text: String.raw`$5$` },
      ],
      correctOption: 'D',
      explanation: String.raw`Đạo hàm $f'(x) = 3x^2 - 12 = 0 \Leftrightarrow x = \pm 2$, nên $f(x)$ có $2$ điểm cực trị (với $f(-2) = 16 \ne 0$, $f(2) = -16 \ne 0$). Phương trình $f(x) = x(x^2 - 12) = 0$ có $3$ nghiệm đơn phân biệt là $0$ và $\pm 2\sqrt{3}$. Do đó số điểm cực trị của $g(x) = |f(x)|$ là $2 + 3 = 5$.`,
    },

    // Câu 18 — MCQ (Note: PDF had duplicate option C "113,1 cm³ (1)" due to 4πR² = (4/3)πR³ at R=3; replaced distractor C with 37,7 cm³)
    {
      id: 'tsa03-q18',
      number: 18,
      part: 1,
      type: 'mcq',
      points: 1,
      prompt: String.raw`Một mô hình khối cầu đặc có đường kính bằng $6\ \mathrm{cm}$. Thể tích của khối cầu đó (làm tròn kết quả đến chữ số thập phân thứ nhất) bằng:`,
      options: [
        { key: 'A', text: String.raw`$113{,}1\ \mathrm{cm}^3$` },
        { key: 'B', text: String.raw`$904{,}8\ \mathrm{cm}^3$` },
        { key: 'C', text: String.raw`$37{,}7\ \mathrm{cm}^3$` },
        { key: 'D', text: String.raw`$84{,}8\ \mathrm{cm}^3$` },
      ],
      correctOption: 'A',
      explanation: String.raw`Bán kính khối cầu là $R = \dfrac{6}{2} = 3\ \mathrm{cm}$ (chú ý đề cho đường kính, không thay nhầm $R = 6$). Thể tích khối cầu là $V = \dfrac{4}{3}\pi R^3 = \dfrac{4}{3}\pi \cdot 3^3 = 36\pi \approx 113{,}1\ \mathrm{cm}^3$.`,
    },

    // Câu 19 — True/False (4 statements)
    {
      id: 'tsa03-q19',
      number: 19,
      part: 1,
      type: 'true_false',
      labelStyle: 'number',
      points: 1,
      prompt: String.raw`Trong không gian $Oxyz$, cho đường thẳng $d : \dfrac{x - 1}{2} = \dfrac{y + 2}{-1} = \dfrac{z - 3}{2}$ và mặt phẳng $(P) : 2x - y + 2z - 5 = 0$. Xét tính đúng/sai của các mệnh đề sau:`,
      statements: [
        {
          key: '1',
          text: String.raw`Điểm $A(1;\, -2;\, 3)$ thuộc đường thẳng $d$.`,
          correct: true,
        },
        {
          key: '2',
          text: String.raw`Vectơ $\vec{u} = (2;\, -1;\, 2)$ là một vectơ chỉ phương của $d$ và đường thẳng $d$ vuông góc với mặt phẳng $(P)$.`,
          correct: true,
        },
        {
          key: '3',
          text: String.raw`Điểm $B(3;\, -3;\, 1)$ cũng nằm trên đường thẳng $d$.`,
          correct: false,
        },
        {
          key: '4',
          text: String.raw`Đường thẳng $d$ nằm hoàn toàn trong mặt phẳng $(P)$.`,
          correct: false,
        },
      ],
      explanation: String.raw`(1) Đúng: thay $A(1;\, -2;\, 3)$ vào phương trình chính tắc của $d$ ta được $\dfrac{0}{2} = \dfrac{0}{-1} = \dfrac{0}{2} = 0$. (2) Đúng: vectơ chỉ phương của $d$ là $\vec{u}_d = (2;\, -1;\, 2)$ trùng với vectơ pháp tuyến $\vec{n}_P = (2;\, -1;\, 2)$ của $(P)$, nên $d \perp (P)$. (3) Sai: thay $B(3;\, -3;\, 1)$ vào $d$ được $\dfrac{3 - 1}{2} = 1$, $\dfrac{-3 + 2}{-1} = 1$, nhưng $\dfrac{1 - 3}{2} = -1 \ne 1$. (4) Sai: vì $d \perp (P)$ nên $d$ cắt $(P)$ tại duy nhất một điểm (hơn nữa $A \notin (P)$ vì $2 \cdot 1 - (-2) + 2 \cdot 3 - 5 = 5 \ne 0$), không thể nằm trong $(P)$.`,
    },

    // Câu 20 — MCQ
    {
      id: 'tsa03-q20',
      number: 20,
      part: 1,
      type: 'mcq',
      points: 1,
      prompt: String.raw`Cho tích phân $\displaystyle \int_0^2 \dfrac{2}{2x + 1}\,\mathrm{d}x = \ln S$. Giá trị của $S$ bằng:`,
      options: [
        { key: 'A', text: String.raw`$7$` },
        { key: 'B', text: String.raw`$5$` },
        { key: 'C', text: String.raw`$4$` },
        { key: 'D', text: String.raw`$10$` },
      ],
      correctOption: 'B',
      explanation: String.raw`Ta có $\displaystyle \int_0^2 \dfrac{2}{2x + 1}\,\mathrm{d}x = \Big[\ln|2x + 1|\Big]_0^2 = \ln 5 - \ln 1 = \ln 5$. Suy ra $S = 5$.`,
    },

    // Câu 21 — True/False (2 statements)
    {
      id: 'tsa03-q21',
      number: 21,
      part: 1,
      type: 'true_false',
      labelStyle: 'number',
      points: 1,
      prompt: String.raw`Cho hàm số $f(x) = (x + 5)^5$ trên $\mathbb{R}$. Xác định tính đúng/sai của mỗi khẳng định sau:`,
      statements: [
        {
          key: '1',
          text: String.raw`Giá trị đạo hàm cấp một $f'(2)$ bằng $12005$.`,
          correct: true,
        },
        {
          key: '2',
          text: String.raw`Giá trị đạo hàm cấp hai $f''(2)$ bằng $6860$.`,
          correct: true,
        },
      ],
      explanation: String.raw`(1) Đúng: $f'(x) = 5(x + 5)^4 \Rightarrow f'(2) = 5 \cdot 7^4 = 5 \cdot 2401 = 12005$. (2) Đúng: $f''(x) = 20(x + 5)^3 \Rightarrow f''(2) = 20 \cdot 7^3 = 20 \cdot 343 = 6860$.`,
    },

    // Câu 22 — MCQ
    {
      id: 'tsa03-q22',
      number: 22,
      part: 1,
      type: 'mcq',
      points: 1,
      prompt: String.raw`Tập nghiệm của bất phương trình $\log_{1/2}(2x - 1) > \log_{1/2}(x + 1)$ là:`,
      options: [
        { key: 'A', text: String.raw`$S = (-\infty;\, 2)$` },
        { key: 'B', text: String.raw`$S = (-1;\, 2)$` },
        { key: 'C', text: String.raw`$S = (2;\, +\infty)$` },
        { key: 'D', text: String.raw`$S = \left(\dfrac{1}{2};\, 2\right)$` },
      ],
      correctOption: 'D',
      explanation: String.raw`Điều kiện xác định: $2x - 1 > 0$ và $x + 1 > 0 \Leftrightarrow x > \dfrac{1}{2}$. Vì cơ số $\dfrac{1}{2} \in (0;\, 1)$ nên bất phương trình tương đương $2x - 1 < x + 1 \Leftrightarrow x < 2$. Kết hợp điều kiện xác định ta được $S = \left(\dfrac{1}{2};\, 2\right)$.`,
    },

    // Câu 23 — True/False (3 statements)
    {
      id: 'tsa03-q23',
      number: 23,
      part: 1,
      type: 'true_false',
      labelStyle: 'number',
      points: 1,
      prompt: String.raw`Trong y học, đầu phát sóng xung kích của máy tán sỏi thận ngoài cơ thể có thiết diện là một nửa đường Elip $(E) : \dfrac{x^2}{225} + \dfrac{y^2}{81} = 1$ (đơn vị trên trục là $\mathrm{cm}$). Nguồn phát sóng đặt tại tiêu điểm $F_1$ sẽ hội tụ chính xác tại viên sỏi đặt ở tiêu điểm $F_2$. Xét tính đúng/sai của các phát biểu sau:`,
      statements: [
        {
          key: '1',
          text: String.raw`Độ dài trục lớn của Elip $(E)$ bằng $15\ \mathrm{cm}$.`,
          correct: false,
        },
        {
          key: '2',
          text: String.raw`Khoảng cách từ nguồn phát sóng $F_1$ đến viên sỏi $F_2$ (tiêu cự $2c$) bằng $24\ \mathrm{cm}$.`,
          correct: true,
        },
        {
          key: '3',
          text: String.raw`Tổng quãng đường sóng truyền từ $F_1$ đến một điểm bất kỳ $M$ trên mặt phản xạ Elip rồi tới $F_2$ luôn không đổi và bằng $30\ \mathrm{cm}$.`,
          correct: true,
        },
      ],
      explanation: String.raw`Từ phương trình $(E): \dfrac{x^2}{15^2} + \dfrac{y^2}{9^2} = 1$, ta có $a = 15$ và $b = 9$. (1) Sai: độ dài trục lớn là $2a = 30\ \mathrm{cm}$ (còn $a = 15\ \mathrm{cm}$ là bán trục lớn). (2) Đúng: $c = \sqrt{a^2 - b^2} = \sqrt{225 - 81} = 12\ \mathrm{cm}$, suy ra tiêu cự $F_1F_2 = 2c = 24\ \mathrm{cm}$. (3) Đúng: theo định nghĩa Elip, với mọi $M \in (E)$ ta luôn có $MF_1 + MF_2 = 2a = 30\ \mathrm{cm}$.`,
    },

    // Câu 24 — True/False (3 statements)
    {
      id: 'tsa03-q24',
      number: 24,
      part: 1,
      type: 'true_false',
      labelStyle: 'number',
      points: 1,
      prompt: String.raw`Từ một tấm bìa hình vuông cạnh $30\ \mathrm{cm}$, người ta cắt bỏ bốn hình vuông nhỏ bằng nhau có cạnh $x\ (\mathrm{cm})$ ở bốn góc rồi gấp các mép lên để được một chiếc hộp hình hộp chữ nhật không có nắp. Xét tính đúng/sai của các khẳng định sau:`,
      statements: [
        {
          key: '1',
          text: String.raw`Điều kiện thực tế của $x$ để gấp được chiếc hộp là $0 < x < 15$.`,
          correct: true,
        },
        {
          key: '2',
          text: String.raw`Thể tích chiếc hộp theo $x$ là $V(x) = x(30 - x)^2\ (\mathrm{cm}^3)$.`,
          correct: false,
        },
        {
          key: '3',
          text: String.raw`Thể tích chiếc hộp đạt giá trị lớn nhất bằng $1968\ \mathrm{cm}^3$ khi $x = 5\ \mathrm{cm}$.`,
          correct: false,
        },
      ],
      explanation: String.raw`(1) Đúng: cạnh đáy chiếc hộp là $30 - 2x > 0$ cùng điều kiện $x > 0 \Leftrightarrow 0 < x < 15$. (2) Sai: mỗi cạnh tấm bìa bị cắt ở cả hai đầu nên đáy hộp là hình vuông cạnh $30 - 2x$, chiều cao $x$, suy ra $V(x) = x(30 - 2x)^2\ (\mathrm{cm}^3)$. (3) Sai: đạo hàm $V'(x) = (30 - 2x)(30 - 6x) = 0$ trên $(0;\, 15)$ cho nghiệm $x = 5\ \mathrm{cm}$, khi đó $V_{\max} = V(5) = 5 \cdot 20^2 = 2000\ \mathrm{cm}^3 \ne 1968\ \mathrm{cm}^3$.`,
    },

    // Câu 25 — True/False (3 statements)
    {
      id: 'tsa03-q25',
      number: 25,
      part: 1,
      type: 'true_false',
      labelStyle: 'number',
      points: 1,
      prompt: String.raw`Cho hai biến cố $A$ và $B$ có $P(A) = 0{,}4$; $P(B) = 0{,}5$ và $P(A \cup B) = 0{,}7$. Mỗi phát biểu sau là đúng hay sai?`,
      statements: [
        {
          key: '1',
          text: String.raw`Xác suất biến cố giao $P(AB)$ bằng $0{,}3$.`,
          correct: false,
        },
        {
          key: '2',
          text: String.raw`Hai biến cố $A$ và $B$ xung khắc với nhau.`,
          correct: false,
        },
        {
          key: '3',
          text: String.raw`Xác suất có điều kiện $P(A \mid B)$ bằng $0{,}4$.`,
          correct: true,
        },
      ],
      explanation: String.raw`(1) Sai: theo công thức cộng xác suất, $P(AB) = P(A) + P(B) - P(A \cup B) = 0{,}4 + 0{,}5 - 0{,}7 = 0{,}2$. (2) Sai: vì $P(AB) = 0{,}2 > 0$ nên $A$ và $B$ không xung khắc (thực tế $P(AB) = P(A)P(B)$ nên hai biến cố độc lập). (3) Đúng: $P(A \mid B) = \dfrac{P(AB)}{P(B)} = \dfrac{0{,}2}{0{,}5} = 0{,}4$.`,
    },

    // Câu 26 — Drag & Drop (Blank) + ConeVisual
    {
      id: 'tsa03-q26',
      number: 26,
      part: 1,
      type: 'drag_drop',
      mode: 'blank',
      points: 1,
      prompt: String.raw`Kéo biểu thức ở các ô vuông thả vào vị trí thích hợp: Cho hình nón tròn xoay có bán kính đáy $r = 9\ \mathrm{cm}$ và chiều cao $h = 12\ \mathrm{cm}$ (tham khảo hình vẽ). Độ dài đường sinh của hình nón là (1) $\mathrm{cm}$, diện tích xung quanh bằng (2) $\mathrm{cm}^2$ và thể tích khối nón bằng (3) $\mathrm{cm}^3$.`,
      visual: {
        kind: 'cone',
        radiusLabel: 'r = 9 cm',
        heightLabel: 'h = 12 cm',
        caption: String.raw`Hình nón tròn xoay có bán kính đáy $r = 9\ \mathrm{cm}$ và chiều cao $h = 12\ \mathrm{cm}$`,
      },
      chips: [
        { id: 'tsa03-q26-c1', label: String.raw`$972\pi$` },
        { id: 'tsa03-q26-c2', label: String.raw`$15$` },
        { id: 'tsa03-q26-c3', label: String.raw`$324\pi$` },
        { id: 'tsa03-q26-c4', label: String.raw`$135\pi$` },
        { id: 'tsa03-q26-c5', label: String.raw`$21$` },
        { id: 'tsa03-q26-c6', label: String.raw`$108\pi$` },
      ],
      slots: [
        {
          id: 'tsa03-q26-s1',
          prompt: 'Độ dài đường sinh của hình nón là',
          afterText: String.raw`$\mathrm{cm}$.`,
          correctChipId: 'tsa03-q26-c2',
        },
        {
          id: 'tsa03-q26-s2',
          prompt: 'Diện tích xung quanh của hình nón bằng',
          afterText: String.raw`$\mathrm{cm}^2$.`,
          correctChipId: 'tsa03-q26-c4',
        },
        {
          id: 'tsa03-q26-s3',
          prompt: 'Thể tích của khối nón bằng',
          afterText: String.raw`$\mathrm{cm}^3$.`,
          correctChipId: 'tsa03-q26-c3',
        },
      ],
      explanation: String.raw`Độ dài đường sinh $l = \sqrt{r^2 + h^2} = \sqrt{9^2 + 12^2} = \sqrt{225} = 15\ \mathrm{cm}$. Diện tích xung quanh $S_{xq} = \pi r l = \pi \cdot 9 \cdot 15 = 135\pi\ \mathrm{cm}^2$. Thể tích khối nón $V = \dfrac{1}{3}\pi r^2 h = \dfrac{1}{3}\pi \cdot 9^2 \cdot 12 = 324\pi\ \mathrm{cm}^3$.`,
    },

    // Câu 27 — True/False (3 statements)
    {
      id: 'tsa03-q27',
      number: 27,
      part: 1,
      type: 'true_false',
      labelStyle: 'number',
      points: 1,
      prompt: String.raw`Cho hàm số $f(x)$ có đạo hàm liên tục trên $\mathbb{R}$ thỏa mãn $f'(x) = 6x + 1$ và $f(0) = 8$. Xét tính đúng/sai của các mệnh đề sau:`,
      statements: [
        {
          key: '1',
          text: String.raw`Hàm số $f(x)$ có công thức là $f(x) = 3x^2 + x + 0$.`,
          correct: false,
        },
        {
          key: '2',
          text: String.raw`Giá trị của tích phân $\displaystyle \int_0^4 f'(x)\,\mathrm{d}x$ bằng $60$.`,
          correct: false,
        },
        {
          key: '3',
          text: String.raw`Giá trị $f(4)$ bằng $60$.`,
          correct: true,
        },
      ],
      explanation: String.raw`(1) Sai: $f(x) = \displaystyle \int (6x + 1)\,\mathrm{d}x = 3x^2 + x + C$; từ $f(0) = 8 \Rightarrow C = 8$, nên $f(x) = 3x^2 + x + 8$. (2) Sai: $\displaystyle \int_0^4 f'(x)\,\mathrm{d}x = \Big[3x^2 + x\Big]_0^4 = 48 + 4 = 52 \ne 60$. (3) Đúng: $f(4) = 3 \cdot 4^2 + 4 + 8 = 60$ (hoặc $f(4) = f(0) + 52 = 60$).`,
    },

    // Câu 28 — Short Answer (Single)
    {
      id: 'tsa03-q28',
      number: 28,
      part: 1,
      type: 'short_answer',
      points: 1,
      prompt: String.raw`Trong không gian $Oxyz$, cho hai điểm $A(1;\, 1;\, 5)$ và $B(4;\, -2;\, 2)$. Điểm $M(x_0;\, y_0;\, z_0)$ thuộc mặt phẳng $(Oxy)$ sao cho biểu thức $T = MA^2 + 2MB^2$ đạt giá trị nhỏ nhất. Giá trị của tổng $x_0 + y_0 + z_0$ bằng bao nhiêu?`,
      acceptedAnswers: ['2'],
      displayAnswer: '2',
      placeholder: 'Nhập tổng x₀ + y₀ + z₀',
      explanation: String.raw`Gọi $I$ là tâm tỷ cự thỏa mãn $\overrightarrow{IA} + 2\overrightarrow{IB} = \vec{0}$, suy ra $I = \left(\dfrac{1 + 2 \cdot 4}{3};\, \dfrac{1 + 2 \cdot (-2)}{3};\, \dfrac{5 + 2 \cdot 2}{3}\right) = (3;\, -1;\, 3)$. Khi đó $T = 3MI^2 + IA^2 + 2IB^2$ đạt nhỏ nhất khi $MI$ nhỏ nhất, tức $M$ là hình chiếu vuông góc của $I$ lên $(Oxy)$. Suy ra $M(3;\, -1;\, 0)$ và $x_0 + y_0 + z_0 = 3 + (-1) + 0 = 2$.`,
    },

    // Câu 29 — Short Answer (Single)
    {
      id: 'tsa03-q29',
      number: 29,
      part: 1,
      type: 'short_answer',
      points: 1,
      prompt: String.raw`Trong khí tượng học, mối liên hệ giữa áp suất khí quyển $P$ (đo bằng $\mathrm{kPa}$) và độ cao $h$ ($\mathrm{km}$) so với mực nước biển được mô hình hóa bởi công thức $\ln\left(\dfrac{P}{100}\right) = -\dfrac{h}{7}$. Một bóng thám không bay lên độ cao $35\ \mathrm{km}$ ghi nhận áp suất bằng $100e^{-m}\ \mathrm{kPa}$. Giá trị của $m$ bằng bao nhiêu?`,
      acceptedAnswers: ['5'],
      displayAnswer: '5',
      placeholder: 'Nhập giá trị m',
      explanation: String.raw`Tại độ cao $h = 35\ \mathrm{km}$, ta có $\ln\left(\dfrac{P}{100}\right) = -\dfrac{35}{7} = -5 \Rightarrow \dfrac{P}{100} = e^{-5} \Rightarrow P = 100e^{-5}\ \mathrm{kPa}$. Đối chiếu với $100e^{-m}$ suy ra $m = 5$.`,
    },

    // Câu 30 — MCQ
    {
      id: 'tsa03-q30',
      number: 30,
      part: 1,
      type: 'mcq',
      points: 1,
      prompt: String.raw`Trong không gian $Oxyz$, khoảng cách từ điểm $M(1;\, -2;\, 3)$ đến mặt phẳng $(P) : 2x + 3y + 6z + 14 = 0$ bằng:`,
      options: [
        { key: 'A', text: String.raw`$28$` },
        { key: 'B', text: String.raw`$4$` },
        { key: 'C', text: String.raw`$6$` },
        { key: 'D', text: String.raw`$\dfrac{4}{7}$` },
      ],
      correctOption: 'B',
      explanation: String.raw`Áp dụng công thức khoảng cách từ điểm đến mặt phẳng: $d\big(M,\, (P)\big) = \dfrac{|2 \cdot 1 + 3 \cdot (-2) + 6 \cdot 3 + 14|}{\sqrt{2^2 + 3^2 + 6^2}} = \dfrac{|2 - 6 + 18 + 14|}{\sqrt{49}} = \dfrac{28}{7} = 4$.`,
    },

    // Câu 31 — Short Answer (Multi-blank)
    {
      id: 'tsa03-q31',
      number: 31,
      part: 1,
      type: 'short_answer',
      points: 1,
      prompt: String.raw`Cho ba số theo thứ tự $-1;\, x;\, 3x - 5$ lập thành một cấp số cộng. Giá trị của $x$ là (1) và công sai $d$ của cấp số cộng đó là (2).`,
      acceptedAnswers: [],
      blanks: [
        {
          id: '1',
          label: '(1) Giá trị của x',
          acceptedAnswers: ['6'],
          displayAnswer: '6',
          placeholder: 'Nhập x',
        },
        {
          id: '2',
          label: '(2) Công sai d',
          acceptedAnswers: ['7'],
          displayAnswer: '7',
          placeholder: 'Nhập d',
        },
      ],
      explanation: String.raw`Theo tính chất ba số hạng liên tiếp của cấp số cộng: $2x = (-1) + (3x - 5) \Leftrightarrow 2x = 3x - 6 \Leftrightarrow x = 6$. Khi đó ba số là $-1;\, 6;\, 13$, nên công sai $d = 6 - (-1) = 7$.`,
    },

    // Câu 32 — Short Answer (Single)
    {
      id: 'tsa03-q32',
      number: 32,
      part: 1,
      type: 'short_answer',
      points: 1,
      prompt: String.raw`Điền số nguyên dương thích hợp vào ô trống: Trong không gian $Oxyz$, cho mặt cầu $(S) : x^2 + y^2 + z^2 - 6x + 4y - 2mz + m^2 - 2m = 0$, với $m$ là tham số dương. Biết diện tích mặt cầu $(S)$ bằng $108\pi$, giá trị của $m$ bằng bao nhiêu?`,
      acceptedAnswers: ['7'],
      displayAnswer: '7',
      placeholder: 'Nhập giá trị m',
      explanation: String.raw`Mặt cầu $(S)$ có tâm $I(3;\, -2;\, m)$ và bình phương bán kính $R^2 = 3^2 + (-2)^2 + m^2 - (m^2 - 2m) = 13 + 2m$. Diện tích mặt cầu là $S = 4\pi R^2 = 108\pi \Rightarrow R^2 = 27 \Leftrightarrow 13 + 2m = 27 \Leftrightarrow m = 7$ (thỏa mãn $m > 0$).`,
    },

    // Câu 33 — Short Answer (Multi-blank)
    {
      id: 'tsa03-q33',
      number: 33,
      part: 1,
      type: 'short_answer',
      points: 1,
      prompt: String.raw`Cho hàm số $y = 10\sin x \sin\left(x + \dfrac{\pi}{2}\right) + 1$. Giá trị lớn nhất của $y$ là (1) và giá trị nhỏ nhất của $y$ là (2).`,
      acceptedAnswers: [],
      blanks: [
        {
          id: '1',
          label: '(1) Giá trị lớn nhất của y',
          acceptedAnswers: ['6'],
          displayAnswer: '6',
          placeholder: 'Nhập GTLN',
        },
        {
          id: '2',
          label: '(2) Giá trị nhỏ nhất của y',
          acceptedAnswers: ['-4'],
          displayAnswer: '-4',
          placeholder: 'Nhập GTNN',
        },
      ],
      explanation: String.raw`Vì $\sin\left(x + \dfrac{\pi}{2}\right) = \cos x$ nên $y = 10\sin x\cos x + 1 = 5\sin 2x + 1$. Do $-1 \le \sin 2x \le 1$ với mọi $x \in \mathbb{R}$ nên $-4 \le y \le 6$. Vậy giá trị lớn nhất của $y$ là $6$ và giá trị nhỏ nhất của $y$ là $-4$.`,
    },

    // Câu 34 — Short Answer (Single)
    {
      id: 'tsa03-q34',
      number: 34,
      part: 1,
      type: 'short_answer',
      points: 1,
      prompt: String.raw`Biết tổng $S = \dfrac{1}{1 \cdot 2} + \dfrac{1}{2 \cdot 3} + \dfrac{1}{3 \cdot 4} + \dots + \dfrac{1}{24 \cdot 25} = \dfrac{a}{b}$ (với $a, b \in \mathbb{N}^*$ và $\dfrac{a}{b}$ là phân số tối giản). Giá trị của $a + b$ bằng bao nhiêu?`,
      acceptedAnswers: ['49'],
      displayAnswer: '49',
      placeholder: 'Nhập giá trị a + b',
      explanation: String.raw`Áp dụng công thức sai phân $\dfrac{1}{k(k + 1)} = \dfrac{1}{k} - \dfrac{1}{k + 1}$, cộng khử liên tiếp ta được $S = \left(1 - \dfrac{1}{2}\right) + \left(\dfrac{1}{2} - \dfrac{1}{3}\right) + \dots + \left(\dfrac{1}{24} - \dfrac{1}{25}\right) = 1 - \dfrac{1}{25} = \dfrac{24}{25}$. Phân số $\dfrac{24}{25}$ đã tối giản vì $\gcd(24,\, 25) = 1$, suy ra $a = 24$, $b = 25$ và $a + b = 49$.`,
    },

    // Câu 35 — Drag & Drop (Blank)
    {
      id: 'tsa03-q35',
      number: 35,
      part: 1,
      type: 'drag_drop',
      mode: 'blank',
      points: 1,
      prompt: String.raw`Kéo số ở các ô vuông thả vào vị trí thích hợp: Xét các số nguyên dương $x,\, y$ thỏa mãn phương trình $\log_2(2x + 1) + 2x + 1 = \log_2(3y) + 3y$. Khi $y = 3$ thì $x =$ (1); nếu ràng buộc $1 \le y \le 10$ thì có tất cả (2) cặp số nguyên dương $(x;\, y)$ thỏa mãn (lưu ý $x \ge 1$).`,
      chips: [
        { id: 'tsa03-q35-c1', label: String.raw`$5$` },
        { id: 'tsa03-q35-c2', label: String.raw`$7$` },
        { id: 'tsa03-q35-c3', label: String.raw`$10$` },
        { id: 'tsa03-q35-c4', label: String.raw`$4$` },
      ],
      slots: [
        {
          id: 'tsa03-q35-s1',
          prompt: String.raw`Khi $y = 3$ thì $x =$`,
          afterText: '.',
          correctChipId: 'tsa03-q35-c4',
        },
        {
          id: 'tsa03-q35-s2',
          prompt: String.raw`Nếu ràng buộc $1 \le y \le 10$ (với $x \ge 1$) thì có tất cả`,
          afterText: String.raw`cặp số nguyên dương $(x;\, y)$ thỏa mãn.`,
          correctChipId: 'tsa03-q35-c1',
        },
      ],
      explanation: String.raw`Xét hàm đặc trưng $f(t) = \log_2 t + t$ trên $(0;\, +\infty)$, có $f'(t) = \dfrac{1}{t\ln 2} + 1 > 0$ nên $f$ đồng biến trên $(0;\, +\infty)$. Phương trình tương đương $f(2x + 1) = f(3y) \Leftrightarrow 2x + 1 = 3y \Leftrightarrow x = \dfrac{3y - 1}{2}$. Khi $y = 3 \Rightarrow x = 4$. Để $x \in \mathbb{Z}^+$ ($x \ge 1$) thì $3y \ge 3$ và $3y$ lẻ, tương đương $y$ là số lẻ thuộc đoạn $[1;\, 10]$, gồm $y \in \{1;\, 3;\, 5;\, 7;\, 9\}$ — có đúng $5$ cặp thỏa mãn.`,
    },

    // Câu 36 — MCQ + VariationTableVisual
    {
      id: 'tsa03-q36',
      number: 36,
      part: 1,
      type: 'mcq',
      points: 1,
      prompt: String.raw`Cho hàm số bậc ba $y = f(x)$ liên tục trên $\mathbb{R}$ và có bảng biến thiên như hình vẽ dưới đây. Số nghiệm thực phân biệt của phương trình $2f(x) - 1 = 0$ là:`,
      visual: {
        kind: 'variation_table',
        xValues: [
          String.raw`$-\infty$`,
          String.raw`$-1$`,
          String.raw`$1$`,
          String.raw`$+\infty$`,
        ],
        derivativeSigns: [String.raw`$+$`, String.raw`$-$`, String.raw`$+$`],
        derivativeZeros: [String.raw`$0$`, String.raw`$0$`],
        fValues: [
          { value: String.raw`$-\infty$`, position: 'bottom' },
          { value: String.raw`$4$`, position: 'top' },
          { value: String.raw`$-3$`, position: 'bottom' },
          { value: String.raw`$+\infty$`, position: 'top' },
        ],
        arrows: ['up', 'down', 'up'],
        rowLabels: [String.raw`$x$`, String.raw`$f'(x)$`, String.raw`$f(x)$`],
        caption: String.raw`Bảng biến thiên của hàm số bậc ba $y = f(x)$`,
      },
      options: [
        { key: 'A', text: String.raw`$2$` },
        { key: 'B', text: String.raw`$4$` },
        { key: 'C', text: String.raw`$3$` },
        { key: 'D', text: String.raw`$1$` },
      ],
      correctOption: 'C',
      explanation: String.raw`Phương trình $2f(x) - 1 = 0 \Leftrightarrow f(x) = \dfrac{1}{2} = 0{,}5$. Từ bảng biến thiên, vì $-3 < 0{,}5 < 4$ nên đường thẳng $y = 0{,}5$ cắt đồ thị hàm số $y = f(x)$ tại đúng $3$ điểm phân biệt.`,
    },

    // Câu 37 — Short Answer (Single)
    {
      id: 'tsa03-q37',
      number: 37,
      part: 1,
      type: 'short_answer',
      points: 1,
      prompt: String.raw`Cho hình chóp $S.ABC$. Gọi $M,\, N$ lần lượt là các điểm trên cạnh $SA,\, SB$ sao cho $SA = 3SM$ và $3SN = 2SB$. Biết tỉ số thể tích $\dfrac{V_{S.MNC}}{V_{S.ABC}} = \dfrac{a}{b}$ (với $\dfrac{a}{b}$ là phân số tối giản, $a, b \in \mathbb{N}^*$). Giá trị của $a + b$ bằng bao nhiêu?`,
      acceptedAnswers: ['11'],
      displayAnswer: '11',
      placeholder: 'Nhập giá trị a + b',
      explanation: String.raw`Theo công thức tỉ số thể tích cho khối chóp tam giác: $\dfrac{V_{S.MNC}}{V_{S.ABC}} = \dfrac{SM}{SA} \cdot \dfrac{SN}{SB} \cdot \dfrac{SC}{SC} = \dfrac{1}{3} \cdot \dfrac{2}{3} \cdot 1 = \dfrac{2}{9}$. Phân số $\dfrac{2}{9}$ đã tối giản nên $a = 2$, $b = 9$, suy ra $a + b = 11$.`,
    },

    // Câu 38 — Short Answer (Single) + ParabolaVisual
    {
      id: 'tsa03-q38',
      number: 38,
      part: 1,
      type: 'short_answer',
      points: 1,
      prompt: String.raw`Điền số thích hợp vào chỗ trống: Một khung vòm trang trí có dạng hình phẳng giới hạn bởi đường Parabol có chiều rộng đáy $AB = 8\ \mathrm{m}$ và chiều cao $H = 4\ \mathrm{m}$ như hình vẽ. Diện tích hình phẳng giới hạn bởi vòm Parabol và cạnh đáy $AB$ bằng bao nhiêu $\mathrm{m}^2$? (Làm tròn kết quả đến chữ số thập phân thứ nhất.)`,
      visual: {
        kind: 'parabola',
        widthLabel: 'AB = 8 m',
        heightLabel: 'H = 4 m',
        caption: String.raw`Khung vòm Parabol có chiều rộng đáy $AB = 8\ \mathrm{m}$ và chiều cao $H = 4\ \mathrm{m}$`,
      },
      acceptedAnswers: ['21.3', '21,3', '21.33', '21,33', '64/3'],
      displayAnswer: '21,3',
      unit: 'm²',
      placeholder: 'Nhập diện tích (VD: 21,3)',
      explanation: String.raw`Gắn hệ trục tọa độ $Oxy$ với gốc $O$ là trung điểm của $AB$, đỉnh Parabol tại $(0;\, 4)$ và $A(-4;\, 0)$, $B(4;\, 0)$. Phương trình Parabol là $y = 4\left(1 - \dfrac{x^2}{16}\right)$. Diện tích hình phẳng cần tìm là $S = \displaystyle \int_{-4}^4 4\left(1 - \dfrac{x^2}{16}\right)\,\mathrm{d}x = \dfrac{2}{3} \cdot 8 \cdot 4 = \dfrac{64}{3} \approx 21{,}3\ \mathrm{m}^2$.`,
    },

    // Câu 39 — True/False (3 statements)
    {
      id: 'tsa03-q39',
      number: 39,
      part: 1,
      type: 'true_false',
      labelStyle: 'number',
      points: 1,
      prompt: String.raw`Trong tâm lý học nhận thức, tỷ lệ phần trăm kiến thức còn nhớ $R(t)$ (tính bằng $\%$) sau $t$ ngày kể từ khi học xong được mô hình hóa bởi đường cong lãng quên $R(t) = 100 - 20\ln(t + 1)$ với $t \ge 0$. Mỗi phát biểu sau là đúng hay sai?`,
      statements: [
        {
          key: '1',
          text: String.raw`Ngay tại thời điểm vừa học xong ($t = 0$), tỷ lệ ghi nhớ là $100\%$.`,
          correct: true,
        },
        {
          key: '2',
          text: String.raw`Hàm số $R(t)$ luôn nghịch biến trên nửa khoảng $[0;\, +\infty)$.`,
          correct: true,
        },
        {
          key: '3',
          text: String.raw`Tại thời điểm $t = e - 1$ (ngày), tỷ lệ kiến thức còn nhớ đúng bằng $80\%$.`,
          correct: true,
        },
      ],
      explanation: String.raw`(1) Đúng: thay $t = 0$ ta có $R(0) = 100 - 20\ln 1 = 100\%$. (2) Đúng: với mọi $t \ge 0$, đạo hàm $R'(t) = -\dfrac{20}{t + 1} < 0$ nên $R(t)$ luôn nghịch biến trên $[0;\, +\infty)$. (3) Đúng: tại $t = e - 1$, ta có $R(e - 1) = 100 - 20\ln e = 100 - 20 = 80\%$.`,
    },

    // Câu 40 — MCQ
    {
      id: 'tsa03-q40',
      number: 40,
      part: 1,
      type: 'mcq',
      points: 1,
      prompt: String.raw`Một thương hiệu thời trang ra mắt $5$ kiểu áo khoác mới; mỗi kiểu áo đều có $4$ màu sắc khác nhau và mỗi màu đều có đủ $5$ kích cỡ. Hỏi có tất cả bao nhiêu loại áo khoác khác nhau về kiểu, màu hoặc cỡ?`,
      options: [
        { key: 'A', text: String.raw`$96$` },
        { key: 'B', text: String.raw`$14$` },
        { key: 'C', text: String.raw`$25$` },
        { key: 'D', text: String.raw`$100$` },
      ],
      correctOption: 'D',
      explanation: String.raw`Áp dụng quy tắc nhân cho $3$ công đoạn liên tiếp (chọn kiểu áo, chọn màu sắc, chọn kích cỡ): số loại áo khoác khác nhau là $5 \times 4 \times 5 = 100$ loại.`,
    },
  ],
};
