export type Grade = 'O' | 'A+' | 'A' | 'B+' | 'B' | 'C' | 'F';

export type UserRole = 'student' | 'class_teacher' | 'exam_branch';

export interface GradeInfo {
  grade: Grade;
  value: number;
  minMarks: number;
  maxMarks: number;
}

export interface Subject {
  id: string;
  name: string;
  code: string;
  credits: number;
  type: 'theory' | 'lab';
}

export interface MarkEntry {
  subjectId: string;
  mid1?: number;
  mid2?: number;
  internal: number; // Average of mid1 and mid2
  external: number;
  total: number;
  grade: Grade;
}

export interface SemesterRecord {
  semester: number;
  subjects: Subject[];
  marks: MarkEntry[];
  sgpa: number;
  totalCredits: number;
}

export interface AttendanceRecord {
  subjectId: string;
  present: number;
  total: number;
  percentage: number;
}

export interface Student {
  id: string;
  name: string;
  rollNumber: string;
  email: string;
  phone: string;
  profilePicture?: string;
  currentSemester: number;
  semesters: SemesterRecord[];
  currentAttendance: AttendanceRecord[];
  cgpa: number;
  credentials: {
    rollNumber: string;
    password: string;
  };
}

export interface User {
  id: string;
  role: UserRole;
  name: string;
  email: string;
  studentId?: string; // For student role
}

export const GRADE_SYSTEM: Record<Grade, GradeInfo> = {
  'O': { grade: 'O', value: 10, minMarks: 90, maxMarks: 100 },
  'A+': { grade: 'A+', value: 9, minMarks: 80, maxMarks: 89 },
  'A': { grade: 'A', value: 8, minMarks: 70, maxMarks: 79 },
  'B+': { grade: 'B+', value: 7, minMarks: 60, maxMarks: 69 },
  'B': { grade: 'B', value: 6, minMarks: 50, maxMarks: 59 },
  'C': { grade: 'C', value: 5, minMarks: 28, maxMarks: 49 },
  'F': { grade: 'F', value: 0, minMarks: 0, maxMarks: 27 }
};

export function calculateGrade(marks: number): Grade {
  if (marks >= 90) return 'O';
  if (marks >= 80) return 'A+';
  if (marks >= 70) return 'A';
  if (marks >= 60) return 'B+';
  if (marks >= 50) return 'B';
  if (marks >= 28) return 'C';
  return 'F';
}

export function calculateSGPA(marks: MarkEntry[], subjects: Subject[]): number {
  let totalPoints = 0;
  let totalCredits = 0;

  marks.forEach(mark => {
    const subject = subjects.find(s => s.id === mark.subjectId);
    if (subject) {
      const gradeValue = GRADE_SYSTEM[mark.grade].value;
      totalPoints += gradeValue * subject.credits;
      totalCredits += subject.credits;
    }
  });

  return totalCredits > 0 ? Number((totalPoints / totalCredits).toFixed(2)) : 0;
}

export function calculateCGPA(semesters: SemesterRecord[]): number {
  const completedSemesters = semesters.filter(s => s.sgpa > 0);
  if (completedSemesters.length === 0) return 0;

  const totalSGPA = completedSemesters.reduce((sum, sem) => sum + sem.sgpa, 0);
  return Number((totalSGPA / completedSemesters.length).toFixed(2));
}
