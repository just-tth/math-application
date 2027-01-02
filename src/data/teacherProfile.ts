export interface TeacherContactInfo {
  phone: string;
  email: string;
  zalo?: string;
  location?: string;
}

export interface TeacherProfile {
  fullName: string;
  roleTitle: string;
  highSchool: string;
  university: string;
  major: string;
  teachingSubjects: string[];
  platformPurpose: string;
  studentAudienceNote: string;
  contact: TeacherContactInfo;
}

export const TEACHER_PROFILE: TeacherProfile = {
  fullName: 'Thầy Nguyễn Minh Hưng',
  roleTitle: 'Giáo viên Toán THPT & Luyện thi Đánh giá tư duy',
  highSchool: 'Cựu học sinh THPT Chuyên Bắc Giang',
  university: 'Trường Đại học Sư phạm Hà Nội',
  major: 'Cử nhân Sư phạm Toán học',
  teachingSubjects: ['Toán THPT', 'Tư duy Toán học TSA'],
  platformPurpose:
    'Phòng luyện thi Toán trực tuyến dành riêng cho học sinh theo học cùng thầy, giúp các em làm bài mô phỏng sát cấu trúc thi, lưu lịch sử điểm theo từng tài khoản và xem lời giải chi tiết sau khi nộp bài.',
  studentAudienceNote:
    'Học sinh đăng ký tài khoản để được thầy duyệt (hoặc nhập mã mời dùng một lần do thầy cấp) nhằm mở khóa toàn bộ ngân hàng đề. Khách tham quan có thể bấm "Làm thử Demo" để trải nghiệm ngay Đề số 01 ở cả hai phòng luyện.',
  contact: {
    phone: '0912 345 678',
    email: 'thayhung.toan@mathexam.vn',
    zalo: '0912 345 678',
    location: 'Bắc Giang — Hà Nội',
  },
};
