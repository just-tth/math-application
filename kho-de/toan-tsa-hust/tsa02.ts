import type { Exam } from '../../src/types/exam';

export const TSA_EXAM_02: Exam = {
  meta: {
    id: 'tsa-2026-02',
    examType: 'tsa',
    scoringMode: 'tsa_all_or_nothing',
    timeLocked: true,
    organization: 'ĐHBK Hà Nội (HUST)',
    officialQuestionCount: 40,
    title: 'Đề Thi Đánh Giá Tư Duy (TSA) — Đề số 02',
    subtitle: 'Đề chuẩn 40 câu / 60 phút · Phần Tư duy Toán học · Đợt 1 – Kíp 2',
    subject: 'Tư duy Toán học (TSA)',
    grade: 'ĐHBK Hà Nội',
    code: 'TSA-2026-02',
    durationMinutes: 60,
    totalPoints: 40,
    sourceTag: 'Kho đề Dạy Thêm · bo-de-toan-thpt-tsa',
    sessionLabel: 'Đợt 1 – Kíp 2',
    setNumber: 2,
    sourcePdfName: 'De_TSA_02.pdf',
    answerPdfName: 'Huong_Dan_Giai_TSA_02.pdf',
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
    // Câu 1: True/False (3 mệnh đề)
    {
      id: 'tsa02-q1',
      number: 1,
      part: 1,
      type: 'true_false',
      labelStyle: 'number',
      points: 1,
      prompt: String.raw`Một quả bóng cao su được thả rơi tự do theo phương thẳng đứng từ độ cao $10\ \mathrm{m}$ xuống mặt sàn phẳng. Sau mỗi lần chạm đất, quả bóng nảy thẳng đứng lên độ cao bằng một nửa độ cao ngay trước đó. Xét tính đúng/sai của các mệnh đề sau:`,
      statements: [
        {
          key: '1',
          text: String.raw`Độ cao cực đại của quả bóng sau lần chạm đất thứ $3$ là $1,25\ \mathrm{m}$.`,
          correct: true,
        },
        {
          key: '2',
          text: String.raw`Dãy số $(h_n)$ là một cấp số cộng có công sai $d = -\dfrac{1}{2}$.`,
          correct: false,
        },
        {
          key: '3',
          text: String.raw`Tổng quãng đường quả bóng đã đi được (cả rơi xuống và nảy lên) cho đến khi dừng hẳn bằng $20\ \mathrm{m}$.`,
          correct: false,
        },
      ],
      explanation: String.raw`Đáp án: Đ - S - S.
• Mệnh đề (1) [ĐÚNG]: Độ cao cực đại sau lần chạm đất thứ $n$ là $h_n = 10 \cdot \left(\dfrac{1}{2}\right)^n$. Với $n = 3$ ta có $h_3 = \dfrac{10}{8} = 1,25\ \mathrm{m}$.
• Mệnh đề (2) [SAI]: Ta có $h_n = h_{n-1} \cdot \dfrac{1}{2}$ với $|q| = \dfrac{1}{2} < 1$, nên $(h_n)$ là cấp số nhân lùi vô hạn (không phải cấp số cộng).
• Mệnh đề (3) [SAI]: Lần đầu bóng rơi xuống đi $10\ \mathrm{m}$; mỗi độ cao nảy lên $h_n$ đều gồm $1$ lượt lên và $1$ lượt rơi xuống nên phải nhân đôi: $S = 10 + 2(h_1 + h_2 + \cdots) = 10 + 2 \cdot \dfrac{10/2}{1 - 1/2} = 10 + 20 = 30\ \mathrm{m}$ (không phải $20\ \mathrm{m}$).`,
    },

    // Câu 2: True/False (3 mệnh đề)
    {
      id: 'tsa02-q2',
      number: 2,
      part: 1,
      type: 'true_false',
      labelStyle: 'number',
      points: 1,
      prompt: String.raw`Trong y học, đầu phát sóng xung kích của máy tán sỏi thận ngoài cơ thể có thiết diện là một nửa đường Elip $(E): \dfrac{x^2}{169} + \dfrac{y^2}{25} = 1$ (đơn vị trên trục là $\mathrm{cm}$). Nguồn phát sóng đặt tại tiêu điểm $F_1$ sẽ hội tụ chính xác tại viên sỏi đặt ở tiêu điểm $F_2$. Xét tính đúng/sai của các phát biểu sau:`,
      statements: [
        {
          key: '1',
          text: String.raw`Độ dài trục lớn của Elip $(E)$ bằng $13\ \mathrm{cm}$.`,
          correct: false,
        },
        {
          key: '2',
          text: String.raw`Khoảng cách từ nguồn phát sóng $F_1$ đến viên sỏi $F_2$ (tiêu cự $2c$) bằng $24\ \mathrm{cm}$.`,
          correct: true,
        },
        {
          key: '3',
          text: String.raw`Tổng quãng đường sóng truyền từ $F_1$ đến một điểm bất kỳ $M$ trên mặt phản xạ Elip rồi tới $F_2$ luôn không đổi và bằng $26\ \mathrm{cm}$.`,
          correct: true,
        },
      ],
      explanation: String.raw`Đáp án: S - Đ - Đ.
Với $(E): \dfrac{x^2}{169} + \dfrac{y^2}{25} = 1$, ta có $a^2 = 169 \Rightarrow a = 13$ và $b^2 = 25 \Rightarrow b = 5$.
• Mệnh đề (1) [SAI]: Độ dài trục lớn của Elip là $2a = 26\ \mathrm{cm}$ (không phải $13\ \mathrm{cm}$).
• Mệnh đề (2) [ĐÚNG]: Ta có $c = \sqrt{a^2 - b^2} = \sqrt{169 - 25} = 12\ \mathrm{cm} \Rightarrow F_1 F_2 = 2c = 24\ \mathrm{cm}$.
• Mệnh đề (3) [ĐÚNG]: Theo định nghĩa Elip, với mọi $M \in (E)$ ta luôn có $MF_1 + MF_2 = 2a = 26\ \mathrm{cm}$.`,
    },

    // Câu 3: Short Answer (1 chỗ trống)
    {
      id: 'tsa02-q3',
      number: 3,
      part: 1,
      type: 'short_answer',
      points: 1,
      prompt: String.raw`Biết tổng $S = \dfrac{1}{1 \cdot 2} + \dfrac{1}{2 \cdot 3} + \dfrac{1}{3 \cdot 4} + \cdots + \dfrac{1}{99 \cdot 100} = \dfrac{a}{b}$ (với $a, b \in \mathbb{N}^*$ và $\dfrac{a}{b}$ là phân số tối giản). Giá trị của $a + b$ bằng bao nhiêu?`,
      acceptedAnswers: ['199'],
      displayAnswer: '199',
      placeholder: 'Nhập giá trị a + b',
      explanation: String.raw`Dùng phương pháp sai phân: $\dfrac{1}{k(k + 1)} = \dfrac{1}{k} - \dfrac{1}{k + 1}$. Cộng khử liên tiếp được $S = \left(1 - \dfrac{1}{2}\right) + \left(\dfrac{1}{2} - \dfrac{1}{3}\right) + \cdots + \left(\dfrac{1}{99} - \dfrac{1}{100}\right) = 1 - \dfrac{1}{100} = \dfrac{99}{100}$ (đã tối giản vì $\gcd(99, 100) = 1$). Vậy $a = 99$, $b = 100$ và $a + b = 199$.`,
    },

    // Câu 4: True/False (3 mệnh đề)
    {
      id: 'tsa02-q4',
      number: 4,
      part: 1,
      type: 'true_false',
      labelStyle: 'number',
      points: 1,
      prompt: String.raw`Trong tâm lý học nhận thức, tỷ lệ phần trăm kiến thức còn nhớ $R(t)$ (tính bằng $\%$) sau $t$ ngày kể từ khi học xong được mô hình hóa bởi đường cong lãng quên $R(t) = 100 - 20\ln(t + 1)$ với $t \ge 0$. Mỗi phát biểu sau là đúng hay sai?`,
      statements: [
        {
          key: '1',
          text: String.raw`Ngay tại thời điểm vừa học xong ($t = 0$), tỷ lệ ghi nhớ là $80\%$.`,
          correct: false,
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
      explanation: String.raw`Đáp án: S - Đ - Đ.
• Mệnh đề (1) [SAI]: Thay $t = 0$ ta được $R(0) = 100 - 20\ln(1) = 100\%$.
• Mệnh đề (2) [ĐÚNG]: Ta có $R'(t) = -\dfrac{20}{t + 1} < 0$ với mọi $t \ge 0$ nên $R(t)$ luôn nghịch biến trên $[0;\, +\infty)$.
• Mệnh đề (3) [ĐÚNG]: Thay $t = e - 1$ ta có $R(e - 1) = 100 - 20\ln(e) = 100 - 20 = 80\%$.`,
    },

    // Câu 5: True/False (2 mệnh đề)
    {
      id: 'tsa02-q5',
      number: 5,
      part: 1,
      type: 'true_false',
      labelStyle: 'number',
      points: 1,
      prompt: String.raw`Cho $a < b$ và hai hàm số $f(x), g(x)$ liên tục trên đoạn $[a;\, b]$. Hãy xác định tính đúng, sai của mỗi phát biểu sau:`,
      statements: [
        {
          key: '1',
          text: String.raw`$\displaystyle\int_a^b [f(x) \cdot g(x)]\,\mathrm{d}x = \left(\int_a^b f(x)\,\mathrm{d}x\right) \cdot \left(\int_a^b g(x)\,\mathrm{d}x\right)$.`,
          correct: false,
        },
        {
          key: '2',
          text: String.raw`$\displaystyle\int_a^b f(x)\,\mathrm{d}x = -\int_b^a f(x)\,\mathrm{d}x$.`,
          correct: true,
        },
      ],
      explanation: String.raw`Đáp án: S - Đ.
• Mệnh đề (1) [SAI]: Tích phân xác định có tính chất tuyến tính (đưa hằng số ra ngoài và tách tổng/hiệu), nhưng không có tính chất tích phân của một tích bằng tích hai tích phân (chẳng hạn với $f(x) = g(x) = x$ trên $[0;\, 1]$ thì vế trái bằng $\dfrac{1}{3}$ còn vế phải bằng $\dfrac{1}{4}$).
• Mệnh đề (2) [ĐÚNG]: Theo tính chất đổi cận của tích phân xác định, $\displaystyle\int_a^b f(x)\,\mathrm{d}x = -\int_b^a f(x)\,\mathrm{d}x$.`,
    },

    // Câu 6: Short Answer (1 chỗ trống, có hình chóp)
    {
      id: 'tsa02-q6',
      number: 6,
      part: 1,
      type: 'short_answer',
      points: 1,
      prompt: String.raw`Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình vuông cạnh $9\ \mathrm{cm}$, cạnh bên $SA$ vuông góc với mặt đáy và $SA = 12\ \mathrm{cm}$ (tham khảo hình vẽ). Khoảng cách từ điểm $A$ đến mặt phẳng $(SBC)$ bằng bao nhiêu $\mathrm{cm}$?`,
      visual: {
        kind: 'pyramid',
        baseLabel: 'BC = 9 cm',
        heightLabel: 'SA = 12 cm',
        caption: String.raw`Hình chóp $S.ABCD$ có đáy $ABCD$ là hình vuông cạnh $9\ \mathrm{cm}$ và $SA = 12\ \mathrm{cm} \perp (ABCD)$`,
      },
      acceptedAnswers: ['7,2', '7.2', '36/5'],
      displayAnswer: '7,2',
      unit: 'cm',
      placeholder: 'VD: 7,2',
      explanation: String.raw`Kẻ $AH \perp SB$ tại $H$. Vì $ABCD$ là hình vuông nên $BC \perp AB$, lại có $SA \perp (ABCD) \Rightarrow BC \perp SA$. Do đó $BC \perp (SAB) \Rightarrow BC \perp AH$. Suy ra $AH \perp (SBC)$, nên $d\big(A, (SBC)\big) = AH = \dfrac{SA \cdot AB}{\sqrt{SA^2 + AB^2}} = \dfrac{12 \cdot 9}{\sqrt{12^2 + 9^2}} = \dfrac{108}{15} = 7,2\ \mathrm{cm}$.`,
    },

    // Câu 7: MCQ
    {
      id: 'tsa02-q7',
      number: 7,
      part: 1,
      type: 'mcq',
      points: 1,
      prompt: String.raw`Tập nghiệm của bất phương trình $\log_{1/2}(2x - 4) > \log_{1/2}(x + 4)$ là:`,
      options: [
        { key: 'A', text: String.raw`$S = (8;\, +\infty)$` },
        { key: 'B', text: String.raw`$S = (-\infty;\, 8)$` },
        { key: 'C', text: String.raw`$S = (-4;\, 8)$` },
        { key: 'D', text: String.raw`$S = (2;\, 8)$` },
      ],
      correctOption: 'D',
      explanation: String.raw`Điều kiện xác định: $\begin{cases} 2x - 4 > 0 \\ x + 4 > 0 \end{cases} \Leftrightarrow x > 2$. Vì cơ số $\dfrac{1}{2} \in (0;\, 1)$ nên bất phương trình tương đương $2x - 4 < x + 4 \Leftrightarrow x < 8$. Kết hợp với điều kiện xác định ta được tập nghiệm $S = (2;\, 8)$. Chọn D.`,
    },

    // Câu 8: MCQ
    {
      id: 'tsa02-q8',
      number: 8,
      part: 1,
      type: 'mcq',
      points: 1,
      prompt: String.raw`Số nghiệm thuộc đoạn $[0;\, 2\pi]$ của phương trình $2\cos 2x - 1 = 0$ là:`,
      options: [
        { key: 'A', text: String.raw`$5$` },
        { key: 'B', text: String.raw`$3$` },
        { key: 'C', text: String.raw`$2$` },
        { key: 'D', text: String.raw`$4$` },
      ],
      correctOption: 'D',
      explanation: String.raw`Ta có $2\cos 2x - 1 = 0 \Leftrightarrow \cos 2x = \dfrac{1}{2} \Leftrightarrow 2x = \pm\dfrac{\pi}{3} + k2\pi \Leftrightarrow x = \pm\dfrac{\pi}{6} + k\pi\ (k \in \mathbb{Z})$. Trên đoạn $[0;\, 2\pi]$, các nghiệm là $x \in \left\{\dfrac{\pi}{6};\, \dfrac{5\pi}{6};\, \dfrac{7\pi}{6};\, \dfrac{11\pi}{6}\right\}$, gồm đúng $4$ nghiệm. Chọn D.`,
    },

    // Câu 9: Drag & Drop (3 ô trống, 6 thẻ, có hình nón)
    {
      id: 'tsa02-q9',
      number: 9,
      part: 1,
      type: 'drag_drop',
      mode: 'blank',
      points: 1,
      prompt: String.raw`Kéo biểu thức ở các ô vuông thả vào vị trí thích hợp: Cho hình nón tròn xoay có bán kính đáy $r = 5\ \mathrm{cm}$ và chiều cao $h = 12\ \mathrm{cm}$ (tham khảo hình vẽ).`,
      visual: {
        kind: 'cone',
        radiusLabel: 'r = 5 cm',
        heightLabel: 'h = 12 cm',
        caption: String.raw`Hình nón tròn xoay có bán kính đáy $r = 5\ \mathrm{cm}$ và chiều cao $h = 12\ \mathrm{cm}$`,
      },
      chips: [
        { id: 'tsa02-q9-c1', label: String.raw`$60\pi$` },
        { id: 'tsa02-q9-c2', label: String.raw`$65\pi$` },
        { id: 'tsa02-q9-c3', label: String.raw`$100\pi$` },
        { id: 'tsa02-q9-c4', label: String.raw`$13$` },
        { id: 'tsa02-q9-c5', label: String.raw`$300\pi$` },
        { id: 'tsa02-q9-c6', label: String.raw`$17$` },
      ],
      slots: [
        {
          id: 'tsa02-q9-s1',
          prompt: String.raw`Độ dài đường sinh của hình nón là`,
          afterText: String.raw`$\mathrm{cm}$.`,
          correctChipId: 'tsa02-q9-c4',
        },
        {
          id: 'tsa02-q9-s2',
          prompt: String.raw`Diện tích xung quanh bằng`,
          afterText: String.raw`$\mathrm{cm}^2$.`,
          correctChipId: 'tsa02-q9-c2',
        },
        {
          id: 'tsa02-q9-s3',
          prompt: String.raw`Thể tích khối nón bằng`,
          afterText: String.raw`$\mathrm{cm}^3$.`,
          correctChipId: 'tsa02-q9-c3',
        },
      ],
      explanation: String.raw`Độ dài đường sinh của hình nón là $l = \sqrt{r^2 + h^2} = \sqrt{5^2 + 12^2} = 13\ \mathrm{cm}$. Diện tích xung quanh là $S_{xq} = \pi r l = \pi \cdot 5 \cdot 13 = 65\pi\ \mathrm{cm}^2$. Thể tích khối nón là $V = \dfrac{1}{3}\pi r^2 h = \dfrac{1}{3}\pi \cdot 5^2 \cdot 12 = 100\pi\ \mathrm{cm}^3$. Vậy (1) $13$; (2) $65\pi$; (3) $100\pi$.`,
    },

    // Câu 10: Short Answer (1 chỗ trống)
    {
      id: 'tsa02-q10',
      number: 10,
      part: 1,
      type: 'short_answer',
      points: 1,
      prompt: String.raw`Trong khí tượng học, mối liên hệ giữa áp suất khí quyển $P$ (đo bằng $\mathrm{kPa}$) và độ cao $h$ ($\mathrm{km}$) so với mực nước biển được mô hình hóa bởi công thức $\ln\left(\dfrac{P}{100}\right) = -\dfrac{h}{7}$. Một bóng thám không bay lên độ cao $42\ \mathrm{km}$ ghi nhận áp suất bằng $100e^{-m}\ \mathrm{kPa}$. Giá trị của $m$ bằng bao nhiêu?`,
      acceptedAnswers: ['6'],
      displayAnswer: '6',
      placeholder: 'Nhập giá trị m',
      explanation: String.raw`Tại độ cao $h = 42\ \mathrm{km}$, ta có $\ln\left(\dfrac{P}{100}\right) = -\dfrac{42}{7} = -6 \Rightarrow \dfrac{P}{100} = e^{-6} \Rightarrow P = 100e^{-6}\ \mathrm{kPa}$. Đối chiếu với $100e^{-m}$ suy ra $m = 6$.`,
    },

    // Câu 11: Short Answer (1 chỗ trống, có hình Parabol)
    {
      id: 'tsa02-q11',
      number: 11,
      part: 1,
      type: 'short_answer',
      points: 1,
      prompt: String.raw`Điền số thích hợp vào chỗ trống: Một khung vòm trang trí có dạng hình phẳng giới hạn bởi đường Parabol có chiều rộng đáy $AB = 9\ \mathrm{m}$ và chiều cao $H = 4\ \mathrm{m}$ như hình vẽ. Diện tích hình phẳng giới hạn bởi vòm Parabol và cạnh đáy $AB$ bằng bao nhiêu $\mathrm{m}^2$?`,
      visual: {
        kind: 'parabola',
        widthLabel: 'Rộng AB = 9 m',
        heightLabel: 'H = 4 m',
        caption: String.raw`Khung vòm Parabol có chiều rộng đáy $AB = 9\ \mathrm{m}$ và chiều cao $H = 4\ \mathrm{m}$`,
      },
      acceptedAnswers: ['24'],
      displayAnswer: '24',
      unit: 'm²',
      placeholder: 'Nhập diện tích',
      explanation: String.raw`Gắn hệ trục tọa độ $Oxy$ với gốc $O$ là trung điểm $AB$, trục $Ox$ trùng đường thẳng $AB$, đỉnh Parabol là $(0;\, 4)$. Phương trình vòm Parabol là $y = 4\left(1 - \dfrac{4x^2}{9^2}\right)$. Diện tích hình phẳng cần tìm là $S = \displaystyle\int_{-4,5}^{4,5} y(x)\,\mathrm{d}x = \dfrac{2}{3} \cdot AB \cdot H = \dfrac{2}{3} \cdot 9 \cdot 4 = 24\ \mathrm{m}^2$.`,
    },

    // Câu 12: True/False (4 mệnh đề)
    {
      id: 'tsa02-q12',
      number: 12,
      part: 1,
      type: 'true_false',
      labelStyle: 'number',
      points: 1,
      prompt: String.raw`Trong hình học không gian, mỗi phát biểu sau đây là đúng hay sai?`,
      statements: [
        {
          key: '1',
          text: String.raw`Hai mặt phẳng phân biệt cùng vuông góc với mặt phẳng thứ ba thì song song với nhau.`,
          correct: false,
        },
        {
          key: '2',
          text: String.raw`Hai đường thẳng phân biệt cùng vuông góc với một mặt phẳng thì song song với nhau.`,
          correct: true,
        },
        {
          key: '3',
          text: String.raw`Hai đường thẳng chéo nhau thì không có điểm chung.`,
          correct: true,
        },
        {
          key: '4',
          text: String.raw`Hai đường thẳng phân biệt cùng song song với một mặt phẳng thì song song với nhau.`,
          correct: false,
        },
      ],
      explanation: String.raw`Đáp án: S - Đ - Đ - S.
• Mệnh đề (1) [SAI]: Hai mặt phẳng phân biệt cùng vuông góc với mặt phẳng thứ ba có thể cắt nhau theo một giao tuyến vuông góc với mặt phẳng thứ ba.
• Mệnh đề (2) [ĐÚNG]: Đây là tính chất chuẩn của quan hệ vuông góc giữa đường thẳng và mặt phẳng.
• Mệnh đề (3) [ĐÚNG]: Hai đường thẳng chéo nhau không cùng nằm trong một mặt phẳng nên không có điểm chung.
• Mệnh đề (4) [SAI]: Hai đường thẳng phân biệt cùng song song với một mặt phẳng có thể cắt nhau hoặc chéo nhau.`,
    },

    // Câu 13: MCQ
    {
      id: 'tsa02-q13',
      number: 13,
      part: 1,
      type: 'mcq',
      points: 1,
      prompt: String.raw`Cho hàm số $f(x)$ xác định, có đạo hàm trên $\mathbb{R}$ và thỏa mãn $f(0) = 5$. Đạo hàm của hàm số $g(x) = f(x) \cdot \sin x$ tại $x = 0$ bằng:`,
      options: [
        { key: 'A', text: String.raw`$0$` },
        { key: 'B', text: String.raw`$1$` },
        { key: 'C', text: String.raw`$5$` },
        { key: 'D', text: String.raw`$10$` },
      ],
      correctOption: 'C',
      explanation: String.raw`Áp dụng quy tắc đạo hàm của một tích: $g'(x) = f'(x)\sin x + f(x)\cos x$. Thay $x = 0$: $g'(0) = f'(0)\sin 0 + f(0)\cos 0 = 0 + 5 \cdot 1 = 5$. Chọn C.`,
    },

    // Câu 14: True/False (3 mệnh đề)
    {
      id: 'tsa02-q14',
      number: 14,
      part: 1,
      type: 'true_false',
      labelStyle: 'number',
      points: 1,
      prompt: String.raw`Cho hàm số $f(x)$ có đạo hàm liên tục trên $\mathbb{R}$ thỏa mãn $f'(x) = 6x + 1$ và $f(0) = 2$. Xét tính đúng/sai của các mệnh đề sau:`,
      statements: [
        {
          key: '1',
          text: String.raw`Hàm số $f(x)$ có công thức là $f(x) = 3x^2 + x + 0$.`,
          correct: false,
        },
        {
          key: '2',
          text: String.raw`Giá trị của tích phân $\displaystyle\int_0^4 f'(x)\,\mathrm{d}x$ bằng $52$.`,
          correct: true,
        },
        {
          key: '3',
          text: String.raw`Giá trị $f(4)$ bằng $52$.`,
          correct: false,
        },
      ],
      explanation: String.raw`Đáp án: S - Đ - S.
• Mệnh đề (1) [SAI]: Ta có $f(x) = \displaystyle\int (6x + 1)\,\mathrm{d}x = 3x^2 + x + C$. Từ $f(0) = 2 \Rightarrow C = 2$, nên $f(x) = 3x^2 + x + 2$.
• Mệnh đề (2) [ĐÚNG]: $\displaystyle\int_0^4 f'(x)\,\mathrm{d}x = \int_0^4 (6x + 1)\,\mathrm{d}x = \left.(3x^2 + x)\right|_0^4 = 48 + 4 = 52$.
• Mệnh đề (3) [SAI]: $f(4) = f(0) + \displaystyle\int_0^4 f'(x)\,\mathrm{d}x = 2 + 52 = 54 \ne 52$.`,
    },

    // Câu 15: Short Answer (1 chỗ trống)
    {
      id: 'tsa02-q15',
      number: 15,
      part: 1,
      type: 'short_answer',
      points: 1,
      prompt: String.raw`Cho hình chóp $S.ABC$. Gọi $M, N$ lần lượt là các điểm trên cạnh $SA, SB$ sao cho $SA = 4SM$ và $4SN = 3SB$. Biết tỉ số thể tích $\dfrac{V_{S.MNC}}{V_{S.ABC}} = \dfrac{a}{b}$ (với $\dfrac{a}{b}$ là phân số tối giản, $a, b \in \mathbb{N}^*$). Giá trị của $a + b$ bằng bao nhiêu?`,
      acceptedAnswers: ['19'],
      displayAnswer: '19',
      placeholder: 'Nhập giá trị a + b',
      explanation: String.raw`Từ giả thiết ta có $\dfrac{SM}{SA} = \dfrac{1}{4}$ và $\dfrac{SN}{SB} = \dfrac{3}{4}$. Theo công thức tỉ số thể tích Simson cho khối chóp tam giác: $\dfrac{V_{S.MNC}}{V_{S.ABC}} = \dfrac{SM}{SA} \cdot \dfrac{SN}{SB} \cdot \dfrac{SC}{SC} = \dfrac{1}{4} \cdot \dfrac{3}{4} \cdot 1 = \dfrac{3}{16}$. Vì $\gcd(3, 16) = 1$ nên $a = 3$, $b = 16$, suy ra $a + b = 19$.`,
    },

    // Câu 16: Multi-Select (A, B, D)
    {
      id: 'tsa02-q16',
      number: 16,
      part: 1,
      type: 'multi_select',
      points: 1,
      prompt: String.raw`Chọn tất cả các khẳng định đúng về hàm số $f(x) = x^3 - 48x$:`,
      minSelectHint:
        'Chọn tất cả các khẳng định đúng (quy chế TSA: đúng đủ toàn bộ mới được tính điểm).',
      options: [
        {
          key: 'A',
          text: String.raw`Hàm số $y = x^3 - 48x$ là hàm số lẻ trên $\mathbb{R}$.`,
        },
        {
          key: 'B',
          text: String.raw`Hàm số $y = x^3 - 48x$ đạt cực đại tại $x = -4$.`,
        },
        {
          key: 'C',
          text: String.raw`Hàm số $y = x^3 - 48x$ đồng biến trên khoảng $(-4;\, 4)$.`,
        },
        {
          key: 'D',
          text: String.raw`Đồ thị hàm số $y = x^3 - 48x$ cắt trục hoành tại $3$ điểm phân biệt.`,
        },
      ],
      correctOptions: ['A', 'B', 'D'],
      explanation: String.raw`Đáp án: A, B, D.
• Khẳng định A [ĐÚNG]: Tập xác định $D = \mathbb{R}$ đối xứng và $f(-x) = (-x)^3 - 48(-x) = -(x^3 - 48x) = -f(x)$ nên $f(x)$ là hàm số lẻ.
• Khẳng định B [ĐÚNG]: Ta có $f'(x) = 3x^2 - 48 = 3(x^2 - 16) = 0 \Leftrightarrow x = \pm 4$. Đạo hàm $f'(x)$ đổi dấu từ dương sang âm qua $x = -4$ nên hàm số đạt cực đại tại $x = -4$.
• Khẳng định C [SAI]: Trên khoảng $(-4;\, 4)$ ta có $f'(x) < 0$ nên hàm số nghịch biến (không phải đồng biến).
• Khẳng định D [ĐÚNG]: Phương trình hoành độ giao điểm $x^3 - 48x = 0 \Leftrightarrow x(x^2 - 48) = 0$ có $3$ nghiệm thực phân biệt $x = 0$ và $x = \pm 4\sqrt{3}$.`,
    },

    // Câu 17: MCQ
    {
      id: 'tsa02-q17',
      number: 17,
      part: 1,
      type: 'mcq',
      points: 1,
      prompt: String.raw`Cho tích phân $\displaystyle\int_0^3 \dfrac{2}{2x + 1}\,\mathrm{d}x = \ln S$. Giá trị của $S$ bằng:`,
      options: [
        { key: 'A', text: String.raw`$9$` },
        { key: 'B', text: String.raw`$6$` },
        { key: 'C', text: String.raw`$7$` },
        { key: 'D', text: String.raw`$14$` },
      ],
      correctOption: 'C',
      explanation: String.raw`Ta có $\displaystyle\int_0^3 \dfrac{2}{2x + 1}\,\mathrm{d}x = \left.\ln|2x + 1|\right|_0^3 = \ln 7 - \ln 1 = \ln 7$. Suy ra $S = 7$. Chọn C.`,
    },

    // Câu 18: MCQ
    {
      id: 'tsa02-q18',
      number: 18,
      part: 1,
      type: 'mcq',
      points: 1,
      prompt: String.raw`Giới hạn của dãy số nào dưới đây có giá trị bằng $0$?`,
      options: [
        {
          key: 'A',
          text: String.raw`$\lim \dfrac{\sqrt{25n^4 + n^2}}{n^2 + 1}$`,
        },
        { key: 'B', text: String.raw`$\lim \dfrac{5n^2 - 1}{n^2 + 2}$` },
        { key: 'C', text: String.raw`$\lim \dfrac{\sqrt{n^3 + 1}}{n}$` },
        { key: 'D', text: String.raw`$\lim \dfrac{\sqrt{5n + 1}}{n - 1}$` },
      ],
      correctOption: 'D',
      explanation: String.raw`Ở phương án D, bậc của tử $\sqrt{5n + 1}$ là $\dfrac{1}{2}$ nhỏ hơn bậc của mẫu $(n - 1)$ là $1$, nên $\lim \dfrac{\sqrt{5n + 1}}{n - 1} = \lim \dfrac{\sqrt{5/n + 1/n^2}}{1 - 1/n} = 0$. (Phương án A và B có giới hạn bằng $5$; phương án C có giới hạn bằng $+\infty$). Chọn D.`,
    },

    // Câu 19: True/False (3 mệnh đề)
    {
      id: 'tsa02-q19',
      number: 19,
      part: 1,
      type: 'true_false',
      labelStyle: 'number',
      points: 1,
      prompt: String.raw`Một vật nhỏ dao động điều hòa dọc theo trục $Ox$ với phương trình li độ $x(t) = 6\cos(2\pi t)\ (\mathrm{cm})$, trong đó $t$ tính bằng giây ($t \ge 0$). Xét tính đúng/sai của các phát biểu sau:`,
      statements: [
        {
          key: '1',
          text: String.raw`Biên độ dao động của vật bằng $6\ \mathrm{cm}$.`,
          correct: true,
        },
        {
          key: '2',
          text: String.raw`Chu kỳ tuần hoàn của hàm li độ $x(t)$ là $T = 1$ giây.`,
          correct: true,
        },
        {
          key: '3',
          text: String.raw`Tốc độ cực đại $|x'(t)|_{\max}$ của vật bằng $6\pi\ (\mathrm{cm/s})$.`,
          correct: false,
        },
      ],
      explanation: String.raw`Đáp án: Đ - Đ - S.
Từ $x(t) = 6\cos(2\pi t)$ ta có biên độ $A = 6\ \mathrm{cm}$ và tần số góc $\omega = 2\pi\ \mathrm{rad/s}$.
• Mệnh đề (1) [ĐÚNG]: Biên độ dao động là $A = 6\ \mathrm{cm}$.
• Mệnh đề (2) [ĐÚNG]: Chu kỳ tuần hoàn $T = \dfrac{2\pi}{\omega} = \dfrac{2\pi}{2\pi} = 1$ giây.
• Mệnh đề (3) [SAI]: Vận tốc $v(t) = x'(t) = -12\pi\sin(2\pi t)$, suy ra tốc độ cực đại $|x'(t)|_{\max} = \omega A = 12\pi\ \mathrm{cm/s}$ (không phải $6\pi\ \mathrm{cm/s}$).`,
    },

    // Câu 20: True/False (2 mệnh đề)
    {
      id: 'tsa02-q20',
      number: 20,
      part: 1,
      type: 'true_false',
      labelStyle: 'number',
      points: 1,
      prompt: String.raw`Cho hàm số $f(x) = (x + 5)^5$ trên $\mathbb{R}$. Xác định tính đúng/sai của mỗi khẳng định sau:`,
      statements: [
        {
          key: '1',
          text: String.raw`Giá trị đạo hàm cấp một $f'(1)$ bằng $1296$.`,
          correct: false,
        },
        {
          key: '2',
          text: String.raw`Giá trị đạo hàm cấp hai $f''(1)$ bằng $4320$.`,
          correct: true,
        },
      ],
      explanation: String.raw`Đáp án: S - Đ.
• Mệnh đề (1) [SAI]: Ta có $f'(x) = 5(x + 5)^4 \Rightarrow f'(1) = 5 \cdot 6^4 = 5 \cdot 1296 = 6480 \ne 1296$.
• Mệnh đề (2) [ĐÚNG]: Ta có $f''(x) = 20(x + 5)^3 \Rightarrow f''(1) = 20 \cdot 6^3 = 20 \cdot 216 = 4320$.`,
    },

    // Câu 21: True/False (3 mệnh đề)
    {
      id: 'tsa02-q21',
      number: 21,
      part: 1,
      type: 'true_false',
      labelStyle: 'number',
      points: 1,
      prompt: String.raw`Từ một tấm bìa hình vuông cạnh $30\ \mathrm{cm}$, người ta cắt bỏ bốn hình vuông nhỏ bằng nhau có cạnh $x\ (\mathrm{cm})$ ở bốn góc rồi gấp các mép lên để được một chiếc hộp hình hộp chữ nhật không có nắp. Xét tính đúng/sai của các khẳng định sau:`,
      statements: [
        {
          key: '1',
          text: String.raw`Điều kiện thực tế của $x$ để gấp được chiếc hộp là $0 < x < 30$.`,
          correct: false,
        },
        {
          key: '2',
          text: String.raw`Thể tích chiếc hộp theo $x$ là $V(x) = x(30 - 2x)^2\ (\mathrm{cm}^3)$.`,
          correct: true,
        },
        {
          key: '3',
          text: String.raw`Thể tích chiếc hộp đạt giá trị lớn nhất bằng $1968\ \mathrm{cm}^3$ khi $x = 5\ \mathrm{cm}$.`,
          correct: false,
        },
      ],
      explanation: String.raw`Đáp án: S - Đ - S.
• Mệnh đề (1) [SAI]: Mỗi cạnh tấm bìa bị cắt ở cả hai đầu nên cạnh đáy chiếc hộp là $30 - 2x > 0 \Leftrightarrow 0 < x < 15$ (không phải $0 < x < 30$).
• Mệnh đề (2) [ĐÚNG]: Đáy hộp là hình vuông cạnh $30 - 2x$ và chiều cao là $x$, nên $V(x) = x(30 - 2x)^2\ (\mathrm{cm}^3)$.
• Mệnh đề (3) [SAI]: Ta có $V'(x) = (30 - 2x)(30 - 6x) = 0$ trên $(0;\, 15) \Leftrightarrow x = 5\ \mathrm{cm}$. Khi đó $V_{\max} = V(5) = 5 \cdot 20^2 = 2000\ \mathrm{cm}^3 \ne 1968\ \mathrm{cm}^3$.`,
    },

    // Câu 22: True/False (3 mệnh đề)
    {
      id: 'tsa02-q22',
      number: 22,
      part: 1,
      type: 'true_false',
      labelStyle: 'number',
      points: 1,
      prompt: String.raw`Xét các số tự nhiên có bốn chữ số dạng $N = \overline{4a7b}$ đồng thời chia hết cho cả $5$ và $9$, cùng số tự nhiên $M = 7^{1629}$. Xác định tính đúng/sai của các mệnh đề sau:`,
      statements: [
        {
          key: '1',
          text: String.raw`Chữ số tận cùng $b$ chỉ có thể nhận giá trị $0$ hoặc $5$.`,
          correct: true,
        },
        {
          key: '2',
          text: String.raw`Nếu $N$ là số chẵn thì chữ số $a$ bằng $7$.`,
          correct: true,
        },
        {
          key: '3',
          text: String.raw`Chữ số tận cùng của $M = 7^{1629}$ là chữ số $7$.`,
          correct: true,
        },
      ],
      explanation: String.raw`Đáp án: Đ - Đ - Đ.
• Mệnh đề (1) [ĐÚNG]: Số tự nhiên $N$ chia hết cho $5$ khi và chỉ khi chữ số tận cùng $b \in \{0;\, 5\}$ (cả hai trường hợp đều tồn tại chữ số $a$ thích hợp để $N$ chia hết cho $9$).
• Mệnh đề (2) [ĐÚNG]: Vì $N$ chẵn và chia hết cho $5$ nên $b = 0$. Để $N$ chia hết cho $9$ thì tổng các chữ số $4 + a + 7 + 0 = 11 + a$ chia hết cho $9$ với $a \in \{0, 1, \dots, 9\}$, suy ra $a = 7$.
• Mệnh đề (3) [ĐÚNG]: Ta có $7^4 = 2401 \equiv 1 \pmod{10}$. Vì $1629 = 4 \cdot 407 + 1$ nên $7^{1629} = (7^4)^{407} \cdot 7 \equiv 1 \cdot 7 = 7 \pmod{10}$, tức chữ số tận cùng là $7$.`,
    },

    // Câu 23: MCQ (có bảng biến thiên)
    {
      id: 'tsa02-q23',
      number: 23,
      part: 1,
      type: 'mcq',
      points: 1,
      prompt: String.raw`Cho hàm số bậc ba $y = f(x)$ liên tục trên $\mathbb{R}$ và có bảng biến thiên như hình vẽ dưới đây. Số nghiệm thực phân biệt của phương trình $2f(x) - 2 = 0$ là:`,
      visual: {
        kind: 'variation_table',
        xValues: [String.raw`$-\infty$`, String.raw`$-1$`, String.raw`$2$`, String.raw`$+\infty$`],
        derivativeSigns: ['$+$', '$-$', '$+$'],
        derivativeZeros: ['$0$', '$0$'],
        fValues: [
          { value: String.raw`$-\infty$`, position: 'bottom' },
          { value: '$3$', position: 'top' },
          { value: '$-1$', position: 'bottom' },
          { value: String.raw`$+\infty$`, position: 'top' },
        ],
        arrows: ['up', 'down', 'up'],
        rowLabels: ['$x$', "$f'(x)$", '$f(x)$'],
        caption: String.raw`Bảng biến thiên của hàm số bậc ba $y = f(x)$`,
      },
      options: [
        { key: 'A', text: String.raw`$4$` },
        { key: 'B', text: String.raw`$2$` },
        { key: 'C', text: String.raw`$3$` },
        { key: 'D', text: String.raw`$1$` },
      ],
      correctOption: 'C',
      explanation: String.raw`Phương trình $2f(x) - 2 = 0 \Leftrightarrow f(x) = 1$. Dựa vào bảng biến thiên, vì $-1 < 1 < 3$ nên đường thẳng $y = 1$ cắt đồ thị hàm số $y = f(x)$ tại đúng $3$ điểm phân biệt (mỗi khoảng $(-\infty;\, -1)$, $(-1;\, 2)$ và $(2;\, +\infty)$ có đúng $1$ nghiệm). Chọn C.`,
    },

    // Câu 24: Drag & Drop (2 ô trống, 6 thẻ, có bảng số liệu ghép nhóm)
    {
      id: 'tsa02-q24',
      number: 24,
      part: 1,
      type: 'drag_drop',
      mode: 'blank',
      points: 1,
      prompt: String.raw`Kéo số ở các ô vuông thả vào vị trí thích hợp: Khảo sát quãng đường tập chạy bộ trong tuần ($\mathrm{km}$) của một nhóm thành viên câu lạc bộ thể thao thu được bảng số liệu ghép nhóm dưới đây.`,
      visual: {
        kind: 'table',
        headers: [
          String.raw`Quãng đường ($\mathrm{km}$)`,
          String.raw`$[10;\, 14)$`,
          String.raw`$[14;\, 18)$`,
          String.raw`$[18;\, 22)$`,
          String.raw`$[22;\, 26)$`,
        ],
        rows: [['Số thành viên', '$6$', '$14$', '$12$', '$8$']],
        caption: String.raw`Bảng số liệu ghép nhóm quãng đường chạy bộ trong tuần của các thành viên`,
      },
      chips: [
        { id: 'tsa02-q24-c1', label: String.raw`$19,4$` },
        { id: 'tsa02-q24-c2', label: String.raw`$16,7$` },
        { id: 'tsa02-q24-c3', label: String.raw`$18,2$` },
        { id: 'tsa02-q24-c4', label: String.raw`$40$` },
        { id: 'tsa02-q24-c5', label: String.raw`$44$` },
        { id: 'tsa02-q24-c6', label: String.raw`$16$` },
      ],
      slots: [
        {
          id: 'tsa02-q24-s1',
          prompt: String.raw`Cỡ mẫu của cuộc khảo sát là`,
          afterText: '.',
          correctChipId: 'tsa02-q24-c4',
        },
        {
          id: 'tsa02-q24-s2',
          prompt: String.raw`Số trung bình cộng của mẫu số liệu ghép nhóm là`,
          afterText: String.raw`$\mathrm{km}$.`,
          correctChipId: 'tsa02-q24-c3',
        },
      ],
      explanation: String.raw`Cỡ mẫu của cuộc khảo sát là $n = 6 + 14 + 12 + 8 = 40$. Giá trị đại diện của các nhóm lần lượt là $12, 16, 20, 24$. Số trung bình cộng của mẫu số liệu ghép nhóm là $\overline{x} = \dfrac{12 \cdot 6 + 16 \cdot 14 + 20 \cdot 12 + 24 \cdot 8}{40} = \dfrac{728}{40} = 18,2\ \mathrm{km}$. Vậy (1) $40$; (2) $18,2$.`,
    },

    // Câu 25: True/False (3 mệnh đề)
    {
      id: 'tsa02-q25',
      number: 25,
      part: 1,
      type: 'true_false',
      labelStyle: 'number',
      points: 1,
      prompt: String.raw`Cho hai biến cố $A$ và $B$ có $P(A) = 0,4$; $P(B) = 0,5$ và $P(A \cup B) = 0,7$. Mỗi phát biểu sau là đúng hay sai?`,
      statements: [
        {
          key: '1',
          text: String.raw`Xác suất biến cố giao $P(AB)$ bằng $0,2$.`,
          correct: true,
        },
        {
          key: '2',
          text: String.raw`Hai biến cố $A$ và $B$ xung khắc với nhau.`,
          correct: false,
        },
        {
          key: '3',
          text: String.raw`Xác suất có điều kiện $P(A \mid B)$ bằng $0,4$.`,
          correct: true,
        },
      ],
      explanation: String.raw`Đáp án: Đ - S - Đ.
• Mệnh đề (1) [ĐÚNG]: $P(AB) = P(A) + P(B) - P(A \cup B) = 0,4 + 0,5 - 0,7 = 0,2$.
• Mệnh đề (2) [SAI]: Vì $P(AB) = 0,2 > 0$ nên $A$ và $B$ không xung khắc (hơn nữa $P(AB) = P(A) \cdot P(B) = 0,2$ nên $A, B$ là hai biến cố độc lập).
• Mệnh đề (3) [ĐÚNG]: $P(A \mid B) = \dfrac{P(AB)}{P(B)} = \dfrac{0,2}{0,5} = 0,4$.`,
    },

    // Câu 26: Short Answer (2 chỗ trống)
    {
      id: 'tsa02-q26',
      number: 26,
      part: 1,
      type: 'short_answer',
      points: 1,
      prompt: String.raw`Cho hàm số $y = 4\sin x \sin\left(x + \dfrac{\pi}{2}\right)$. Giá trị lớn nhất của $y$ là (1) và giá trị nhỏ nhất của $y$ là (2).`,
      acceptedAnswers: [],
      blanks: [
        {
          id: '1',
          label: '(1) Giá trị lớn nhất của y',
          acceptedAnswers: ['2'],
          displayAnswer: '2',
          placeholder: 'Nhập GTLN',
        },
        {
          id: '2',
          label: '(2) Giá trị nhỏ nhất của y',
          acceptedAnswers: ['-2'],
          displayAnswer: '-2',
          placeholder: 'Nhập GTNN',
        },
      ],
      explanation: String.raw`Vì $\sin\left(x + \dfrac{\pi}{2}\right) = \cos x$ nên $y = 4\sin x \cos x = 2\sin 2x$. Do $-1 \le \sin 2x \le 1$ với mọi $x \in \mathbb{R}$ nên giá trị lớn nhất là $\max y = 2$ và giá trị nhỏ nhất là $\min y = -2$. Vậy (1) $2$; (2) $-2$.`,
    },

    // Câu 27: MCQ
    {
      id: 'tsa02-q27',
      number: 27,
      part: 1,
      type: 'mcq',
      points: 1,
      prompt: String.raw`Một mô hình khối cầu đặc có đường kính bằng $4\ \mathrm{cm}$. Thể tích của khối cầu đó (làm tròn kết quả đến chữ số thập phân thứ nhất) bằng:`,
      options: [
        { key: 'A', text: String.raw`$25,1\ \mathrm{cm}^3$` },
        { key: 'B', text: String.raw`$268,1\ \mathrm{cm}^3$` },
        { key: 'C', text: String.raw`$50,3\ \mathrm{cm}^3$` },
        { key: 'D', text: String.raw`$33,5\ \mathrm{cm}^3$` },
      ],
      correctOption: 'D',
      explanation: String.raw`Bán kính khối cầu là $R = \dfrac{4}{2} = 2\ \mathrm{cm}$ (chú ý không thay nhầm đường kính vào $R$). Thể tích khối cầu là $V = \dfrac{4}{3}\pi R^3 = \dfrac{4}{3}\pi \cdot 2^3 = \dfrac{32\pi}{3} \approx 33,5\ \mathrm{cm}^3$. Chọn D.`,
    },

    // Câu 28: Short Answer (1 chỗ trống)
    {
      id: 'tsa02-q28',
      number: 28,
      part: 1,
      type: 'short_answer',
      points: 1,
      prompt: String.raw`Điền số nguyên dương thích hợp vào ô trống: Trong không gian $Oxyz$, cho mặt cầu $(S): x^2 + y^2 + z^2 - 2x + 8y - 2mz + m^2 - m = 0$, với $m$ là tham số dương. Biết diện tích mặt cầu $(S)$ bằng $84\pi$, giá trị của $m$ bằng bao nhiêu?`,
      acceptedAnswers: ['4'],
      displayAnswer: '4',
      placeholder: 'Nhập giá trị m',
      explanation: String.raw`Mặt cầu $(S)$ có tâm $I(1;\, -4;\, m)$ và bình phương bán kính $R^2 = 1^2 + (-4)^2 + m^2 - (m^2 - m) = 17 + m$. Từ diện tích mặt cầu $S = 4\pi R^2 = 84\pi \Rightarrow R^2 = 21 \Leftrightarrow 17 + m = 21 \Leftrightarrow m = 4$ (thỏa mãn $m > 0$).`,
    },

    // Câu 29: True/False (3 mệnh đề, có đồ thị f'(x))
    {
      id: 'tsa02-q29',
      number: 29,
      part: 1,
      type: 'true_false',
      labelStyle: 'number',
      points: 1,
      prompt: String.raw`Cho hàm số $y = f(x)$ có đạo hàm liên tục trên $\mathbb{R}$ và đồ thị $y = f'(x)$ cắt trục hoành tại ba điểm phân biệt có hoành độ $-2, 0, 2$ như hình vẽ. Xét tính đúng/sai của mỗi phát biểu sau:`,
      visual: {
        kind: 'derivative_graph',
        roots: [-2, 0, 2],
        rootLabels: ['-2', '0', '2'],
        startsNegative: true,
        curveLabel: "y = f'(x)",
        caption: String.raw`Đồ thị hàm số $y = f'(x)$ cắt trục hoành tại ba điểm phân biệt có hoành độ $-2;\, 0;\, 2$`,
      },
      statements: [
        {
          key: '1',
          text: String.raw`Hàm số $y = f(x)$ có đúng $2$ điểm cực trị.`,
          correct: false,
        },
        {
          key: '2',
          text: String.raw`Hàm số $y = f(x)$ đồng biến trên khoảng $(0;\, 2)$.`,
          correct: false,
        },
        {
          key: '3',
          text: String.raw`Hàm số đạt cực tiểu tại $x = 2$.`,
          correct: true,
        },
      ],
      explanation: String.raw`Đáp án: S - S - Đ.
Từ đồ thị $y = f'(x)$, ta có dấu của $f'(x)$: âm trên $(-\infty;\, -2)$ và $(0;\, 2)$; dương trên $(-2;\, 0)$ và $(2;\, +\infty)$.
• Mệnh đề (1) [SAI]: Đạo hàm $f'(x)$ đổi dấu qua cả $3$ nghiệm đơn $-2, 0, 2$ nên $f(x)$ có đúng $3$ điểm cực trị.
• Mệnh đề (2) [SAI]: Trên khoảng $(0;\, 2)$, đồ thị $f'(x)$ nằm phía dưới trục $Ox$ tức $f'(x) < 0$, nên hàm số nghịch biến trên $(0;\, 2)$.
• Mệnh đề (3) [ĐÚNG]: Qua $x = 2$, $f'(x)$ đổi dấu từ âm sang dương nên $x = 2$ là điểm cực tiểu (còn $x = -2$ cũng là điểm cực tiểu và $x = 0$ là điểm cực đại).`,
    },

    // Câu 30: Drag & Drop (2 ô trống, 6 thẻ, có lưới 5x3)
    {
      id: 'tsa02-q30',
      number: 30,
      part: 1,
      type: 'drag_drop',
      mode: 'blank',
      points: 1,
      prompt: String.raw`Kéo số ở các ô vuông thả vào vị trí thích hợp cho hai nhận xét sau (tham khảo lưới ô vuông $5 \times 3$ bên dưới):`,
      visual: {
        kind: 'grid',
        cols: 5,
        rows: 3,
        caption: String.raw`Lưới ô vuông kích thước $5 \times 3$ gồm $5$ cột và $3$ hàng ô vuông đơn vị`,
      },
      chips: [
        { id: 'tsa02-q30-c1', label: String.raw`$10$` },
        { id: 'tsa02-q30-c2', label: String.raw`$11$` },
        { id: 'tsa02-q30-c3', label: String.raw`$90$` },
        { id: 'tsa02-q30-c4', label: String.raw`$12$` },
        { id: 'tsa02-q30-c5', label: String.raw`$85$` },
        { id: 'tsa02-q30-c6', label: String.raw`$15$` },
      ],
      slots: [
        {
          id: 'tsa02-q30-s1',
          prompt: String.raw`(i) Trên lưới ô vuông kích thước $5 \times 3$ (gồm $5$ cột và $3$ hàng ô vuông đơn vị như hình vẽ), có tất cả`,
          afterText:
            'hình chữ nhật (tính cả hình vuông) được tạo thành từ các đường kẻ của lưới.',
          correctChipId: 'tsa02-q30-c3',
        },
        {
          id: 'tsa02-q30-s2',
          prompt: String.raw`(ii) Tích $P = 1 \times 2 \times 3 \times \cdots \times 50$ kết thúc bằng`,
          afterText: String.raw`chữ số $0$ tận cùng liên tiếp.`,
          correctChipId: 'tsa02-q30-c4',
        },
      ],
      explanation: String.raw`(i) Lưới $5 \times 3$ có $6$ đường kẻ dọc và $4$ đường kẻ ngang. Mỗi cách chọn $2$ đường dọc và $2$ đường ngang tạo thành duy nhất một hình chữ nhật nên có $C_6^2 \cdot C_4^2 = 15 \cdot 6 = 90$ hình.
(ii) Số chữ số $0$ tận cùng liên tiếp của $50!$ bằng số mũ của thừa số nguyên tố $5$ trong $50!$: $\left\lfloor \dfrac{50}{5} \right\rfloor + \left\lfloor \dfrac{50}{25} \right\rfloor = 10 + 2 = 12$. Vậy (1) $90$; (2) $12$.`,
    },

    // Câu 31: Short Answer (1 chỗ trống)
    {
      id: 'tsa02-q31',
      number: 31,
      part: 1,
      type: 'short_answer',
      points: 1,
      prompt: String.raw`Trong không gian $Oxyz$, cho hai điểm $A(-3;\, -3;\, 3)$ và $B(0;\, 3;\, 0)$. Điểm $M(x_0;\, y_0;\, z_0)$ thuộc mặt phẳng $(Oxy)$ sao cho biểu thức $T = MA^2 + 2MB^2$ đạt giá trị nhỏ nhất. Giá trị của tổng $x_0 + y_0 + z_0$ bằng bao nhiêu?`,
      acceptedAnswers: ['0'],
      displayAnswer: '0',
      placeholder: 'Nhập x₀ + y₀ + z₀',
      explanation: String.raw`Gọi $I$ là tâm tỷ cự thỏa mãn $\overrightarrow{IA} + 2\overrightarrow{IB} = \vec{0} \Rightarrow I = \left(\dfrac{x_A + 2x_B}{3};\, \dfrac{y_A + 2y_B}{3};\, \dfrac{z_A + 2z_B}{3}\right) = (-1;\, 1;\, 1)$. Khi đó $T = MA^2 + 2MB^2 = 3MI^2 + IA^2 + 2IB^2$ đạt giá trị nhỏ nhất khi $MI$ nhỏ nhất, tức $M$ là hình chiếu vuông góc của $I$ lên mặt phẳng $(Oxy)$. Suy ra $M(-1;\, 1;\, 0)$, do đó $x_0 + y_0 + z_0 = -1 + 1 + 0 = 0$.`,
    },

    // Câu 32: Short Answer (1 chỗ trống)
    {
      id: 'tsa02-q32',
      number: 32,
      part: 1,
      type: 'short_answer',
      points: 1,
      prompt: String.raw`Có bao nhiêu cách chia $10$ chiếc kẹo giống hệt nhau cho $3$ em nhỏ sao cho em nào cũng nhận được ít nhất $1$ chiếc kẹo?`,
      acceptedAnswers: ['36'],
      displayAnswer: '36',
      placeholder: 'Nhập số cách chia',
      explanation: String.raw`Áp dụng bài toán chia kẹo Euler: số cách chia tương ứng với số nghiệm nguyên dương của phương trình $x_1 + x_2 + x_3 = 10$, bằng $C_{10 - 1}^{3 - 1} = C_9^2 = 36$ cách.`,
    },

    // Câu 33: MCQ
    {
      id: 'tsa02-q33',
      number: 33,
      part: 1,
      type: 'mcq',
      points: 1,
      prompt: String.raw`Trong không gian $Oxyz$, khoảng cách từ điểm $M(3;\, 3;\, 1)$ đến mặt phẳng $(P): 3x + 4y - 11 = 0$ bằng:`,
      options: [
        { key: 'A', text: String.raw`$2$` },
        { key: 'B', text: String.raw`$\dfrac{2}{5}$` },
        { key: 'C', text: String.raw`$10$` },
        { key: 'D', text: String.raw`$4$` },
      ],
      correctOption: 'A',
      explanation: String.raw`Áp dụng công thức khoảng cách từ điểm đến mặt phẳng: $d\big(M, (P)\big) = \dfrac{|3 \cdot 3 + 4 \cdot 3 + 0 \cdot 1 - 11|}{\sqrt{3^2 + 4^2 + 0^2}} = \dfrac{10}{5} = 2$. Chọn A.`,
    },

    // Câu 34: Drag & Drop (2 ô trống, 5 thẻ)
    {
      id: 'tsa02-q34',
      number: 34,
      part: 1,
      type: 'drag_drop',
      mode: 'blank',
      points: 1,
      prompt: String.raw`Kéo số ở các ô vuông thả vào vị trí thích hợp: Cho hàm số $y = \dfrac{2x^2 - 7x + 11}{x - 2}$.`,
      chips: [
        { id: 'tsa02-q34-c1', label: String.raw`$-3$` },
        { id: 'tsa02-q34-c2', label: String.raw`$2$` },
        { id: 'tsa02-q34-c3', label: String.raw`$-7$` },
        { id: 'tsa02-q34-c4', label: String.raw`$1$` },
        { id: 'tsa02-q34-c5', label: String.raw`$3$` },
      ],
      slots: [
        {
          id: 'tsa02-q34-s1',
          prompt: String.raw`Đường tiệm cận xiên của đồ thị có dạng $y = 2x + a$ với $a =$`,
          afterText: '.',
          correctChipId: 'tsa02-q34-c1',
        },
        {
          id: 'tsa02-q34-s2',
          prompt: String.raw`Tâm đối xứng $I(2;\, y_0)$ của đồ thị có tung độ $y_0 =$`,
          afterText: '.',
          correctChipId: 'tsa02-q34-c4',
        },
      ],
      explanation: String.raw`Chia đa thức ta được $y = \dfrac{2x^2 - 7x + 11}{x - 2} = 2x - 3 + \dfrac{5}{x - 2}$. Suy ra đường tiệm cận xiên là $y = 2x - 3 \Rightarrow a = -3$ và đường tiệm cận đứng là $x = 2$. Tâm đối xứng $I$ là giao điểm hai đường tiệm cận nên $y_0 = 2 \cdot 2 - 3 = 1$, tức $I(2;\, 1)$. Vậy (1) $-3$; (2) $1$.`,
    },

    // Câu 35: True/False (4 mệnh đề)
    {
      id: 'tsa02-q35',
      number: 35,
      part: 1,
      type: 'true_false',
      labelStyle: 'number',
      points: 1,
      prompt: String.raw`Trong không gian $Oxyz$, cho đường thẳng $d: \dfrac{x - 1}{2} = \dfrac{y + 2}{-1} = \dfrac{z - 3}{2}$ và mặt phẳng $(P): 2x - y + 2z - 5 = 0$. Xét tính đúng/sai của các mệnh đề sau:`,
      statements: [
        {
          key: '1',
          text: String.raw`Điểm $A(1;\, -2;\, -3)$ thuộc đường thẳng $d$.`,
          correct: false,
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
          text: String.raw`Hình chiếu vuông góc của điểm $M(1;\, -2;\, 3)$ lên mặt phẳng $(P)$ nằm trên đường thẳng $d$.`,
          correct: true,
        },
      ],
      explanation: String.raw`Đáp án: S - Đ - S - Đ.
• Mệnh đề (1) [SAI]: Thay tọa độ $A(1;\, -2;\, -3)$ vào phương trình chính tắc của $d$ ta được $\dfrac{1 - 1}{2} = \dfrac{-2 + 2}{-1} = 0 \ne \dfrac{-3 - 3}{2} = -3$, nên $A \notin d$ (điểm thuộc $d$ là $(1;\, -2;\, 3)$).
• Mệnh đề (2) [ĐÚNG]: Đường thẳng $d$ có vectơ chỉ phương $\vec{u}_d = (2;\, -1;\, 2)$ trùng với vectơ pháp tuyến $\vec{n}_P = (2;\, -1;\, 2)$ của mặt phẳng $(P)$ nên $d \perp (P)$.
• Mệnh đề (3) [SAI]: Thay $B(3;\, -3;\, 1)$ vào $d$ được $\dfrac{3 - 1}{2} = 1$, $\dfrac{-3 + 2}{-1} = 1$, nhưng $\dfrac{1 - 3}{2} = -1 \ne 1$ (ứng với $t = 1$ trên $d$ là điểm $(3;\, -3;\, 5)$) nên $B \notin d$.
• Mệnh đề (4) [ĐÚNG]: Vì $M(1;\, -2;\, 3) \in d$ và $d \perp (P)$ nên đường thẳng qua $M$ vuông góc với $(P)$ chính là $d$, do đó hình chiếu vuông góc của $M$ lên $(P)$ chính là giao điểm của $d$ và $(P)$, hiển nhiên nằm trên $d$.`,
    },

    // Câu 36: Short Answer (1 chỗ trống)
    {
      id: 'tsa02-q36',
      number: 36,
      part: 1,
      type: 'short_answer',
      points: 1,
      prompt: String.raw`Hệ lịch Can Chi đánh dấu các năm theo chu kỳ kết hợp $10$ Thiên Can và $12$ Địa Chi. Biết năm $1288$ là năm Mậu Tý; hỏi tính từ năm $1289$ đến hết năm $2046$ có tất cả bao nhiêu năm Mậu Tý?`,
      acceptedAnswers: ['12'],
      displayAnswer: '12',
      placeholder: 'Nhập số năm Mậu Tý',
      explanation: String.raw`Chu kỳ lặp lại đồng thời cả Thiên Can ($10$) và Địa Chi ($12$) là $\mathrm{BCNN}(10, 12) = 60$ năm. Các năm Mậu Tý trong đoạn $[1289;\, 2046]$ có dạng $1288 + 60k$ với $1 \le k \le \left\lfloor \dfrac{2046 - 1288}{60} \right\rfloor = \left\lfloor \dfrac{758}{60} \right\rfloor = 12$. Vậy có tất cả $12$ năm Mậu Tý.`,
    },

    // Câu 37: Short Answer (2 chỗ trống)
    {
      id: 'tsa02-q37',
      number: 37,
      part: 1,
      type: 'short_answer',
      points: 1,
      prompt: String.raw`Cho ba số theo thứ tự $-4;\, x;\, 3x - 6$ lập thành một cấp số cộng. Giá trị của $x$ là (1) và công sai $d$ của cấp số cộng đó là (2).`,
      acceptedAnswers: [],
      blanks: [
        {
          id: '1',
          label: '(1) Giá trị của x',
          acceptedAnswers: ['10'],
          displayAnswer: '10',
          placeholder: 'Nhập x',
        },
        {
          id: '2',
          label: '(2) Công sai d',
          acceptedAnswers: ['14'],
          displayAnswer: '14',
          placeholder: 'Nhập d',
        },
      ],
      explanation: String.raw`Theo tính chất của cấp số cộng: $2x = (-4) + (3x - 6) \Leftrightarrow 2x = 3x - 10 \Leftrightarrow x = 10$. Khi đó ba số là $-4;\, 10;\, 24$, nên công sai của cấp số cộng là $d = 10 - (-4) = 14$. Vậy (1) $10$; (2) $14$.`,
    },

    // Câu 38: Short Answer (2 chỗ trống)
    {
      id: 'tsa02-q38',
      number: 38,
      part: 1,
      type: 'short_answer',
      points: 1,
      prompt: String.raw`Điền số nguyên thích hợp vào các chỗ trống: Cho hàm số $y = x^3 - 27x + 4$ trên đoạn $[0;\, 6]$. Giá trị lớn nhất của hàm số trên đoạn đã cho là (1) và giá trị nhỏ nhất là (2).`,
      acceptedAnswers: [],
      blanks: [
        {
          id: '1',
          label: '(1) Giá trị lớn nhất',
          acceptedAnswers: ['58'],
          displayAnswer: '58',
          placeholder: 'Nhập GTLN',
        },
        {
          id: '2',
          label: '(2) Giá trị nhỏ nhất',
          acceptedAnswers: ['-50'],
          displayAnswer: '-50',
          placeholder: 'Nhập GTNN',
        },
      ],
      explanation: String.raw`Ta có $y' = 3x^2 - 27 = 0 \Leftrightarrow x = 3 \in [0;\, 6]$ (loại $x = -3 \notin [0;\, 6]$). Tính giá trị hàm số tại các mút và điểm dừng: $y(0) = 4$, $y(3) = 3^3 - 27 \cdot 3 + 4 = -50$, $y(6) = 6^3 - 27 \cdot 6 + 4 = 58$. Vậy $\max_{[0;\, 6]} y = 58$ và $\min_{[0;\, 6]} y = -50$.`,
    },

    // Câu 39: Drag & Drop (2 ô trống, 6 thẻ)
    {
      id: 'tsa02-q39',
      number: 39,
      part: 1,
      type: 'drag_drop',
      mode: 'blank',
      points: 1,
      prompt: String.raw`Kéo số ở các ô vuông thả vào vị trí thích hợp: Xét các số nguyên dương $x, y$ thỏa mãn phương trình $\log_2(2x + 1) + 2x + 1 = \log_2(3y) + 3y$.`,
      chips: [
        { id: 'tsa02-q39-c1', label: String.raw`$9$` },
        { id: 'tsa02-q39-c2', label: String.raw`$20$` },
        { id: 'tsa02-q39-c3', label: String.raw`$10$` },
        { id: 'tsa02-q39-c4', label: String.raw`$12$` },
        { id: 'tsa02-q39-c5', label: String.raw`$5$` },
        { id: 'tsa02-q39-c6', label: String.raw`$4$` },
      ],
      slots: [
        {
          id: 'tsa02-q39-s1',
          prompt: String.raw`Khi $y = 3$ thì $x =$`,
          afterText: '.',
          correctChipId: 'tsa02-q39-c6',
        },
        {
          id: 'tsa02-q39-s2',
          prompt: String.raw`Nếu ràng buộc $1 \le y \le 20$ thì có tất cả`,
          afterText: String.raw`cặp số nguyên dương $(x;\, y)$ thỏa mãn (lưu ý $x \ge 1$).`,
          correctChipId: 'tsa02-q39-c3',
        },
      ],
      explanation: String.raw`Xét hàm đặc trưng $f(t) = \log_2 t + t$ trên $(0;\, +\infty)$. Ta có $f'(t) = \dfrac{1}{t\ln 2} + 1 > 0$ với mọi $t > 0$ nên $f(t)$ đồng biến trên $(0;\, +\infty)$. Phương trình tương đương $f(2x + 1) = f(3y) \Leftrightarrow 2x + 1 = 3y \Leftrightarrow x = \dfrac{3y - 1}{2}$.
• Khi $y = 3 \Rightarrow 2x + 1 = 9 \Leftrightarrow x = 4$.
• Để $x \in \mathbb{Z}^+$ thì $3y \ge 3$ (luôn đúng với $y \ge 1$) và $3y$ là số lẻ $\Leftrightarrow y$ là số lẻ trong đoạn $[1;\, 20]$. Có đúng $10$ giá trị lẻ của $y$ là $1, 3, 5, \dots, 19$, tương ứng $10$ cặp số nguyên dương $(x;\, y)$ thỏa mãn. Vậy (1) $4$; (2) $10$.`,
    },

    // Câu 40: MCQ
    {
      id: 'tsa02-q40',
      number: 40,
      part: 1,
      type: 'mcq',
      points: 1,
      prompt: String.raw`Một thương hiệu thời trang ra mắt $5$ kiểu áo khoác mới; mỗi kiểu áo đều có $6$ màu sắc khác nhau và mỗi màu đều có đủ $7$ kích cỡ. Hỏi có tất cả bao nhiêu loại áo khoác khác nhau về kiểu, màu hoặc cỡ?`,
      options: [
        { key: 'A', text: String.raw`$204$` },
        { key: 'B', text: String.raw`$37$` },
        { key: 'C', text: String.raw`$210$` },
        { key: 'D', text: String.raw`$18$` },
      ],
      correctOption: 'C',
      explanation: String.raw`Áp dụng quy tắc nhân cho $3$ công đoạn liên tiếp (chọn kiểu $\to$ chọn màu $\to$ chọn cỡ): có tất cả $5 \times 6 \times 7 = 210$ loại áo khoác khác nhau. Chọn C.`,
    },
  ],
};
