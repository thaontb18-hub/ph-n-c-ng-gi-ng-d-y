export interface ScheduleItem {
  id: string;
  mon: string;          // Course Code (e.g., AMD201)
  tenMon: string;       // Course Name (e.g., Advanced Microservices...)
  lop: string;          // Class (e.g., CO1303)
  chuyenNganh: string;  // Major (e.g., 3+0 COMP&AI)
  soSinhVien: number;   // Number of students
  part: string;         // Part (e.g., 2 Part)
  giangVien: string;    // Assigned Lecturer (e.g., longndt)
  soGio: number;        // AP Hours (e.g., 45)
}

export interface LecturerStats {
  name: string;
  totalHours: number;
  totalClasses: number;
  totalSubjects: number;
  // Breakdown of hours per class
  classHours: { [className: string]: number };
  // Breakdown of classes per subject
  subjectClasses: { [subjectCode: string]: number };
  // Breakdown of subjects per class
  classSubjects: { [className: string]: Set<string> };
}

export interface SubjectStats {
  code: string;
  name: string;
  totalStudents: number;
  classCount: number;
  lecturerNames: string[];
  lecturersCount: number;
}

export interface ClassStats {
  className: string;
  studentCount: number;
  totalHours: number;
  courses: {
    code: string;
    name: string;
    lecturer: string;
    hours: number;
  }[];
  duplicateLecturers: {
    lecturerName: string;
    courses: string[];
  }[];
}
