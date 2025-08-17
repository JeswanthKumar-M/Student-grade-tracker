import { Student, Subject, MarkEntry, SemesterRecord, AttendanceRecord, calculateGrade, calculateSGPA, calculateCGPA } from './types';

// Define subjects for each semester
export const ALL_SUBJECTS: Record<number, Subject[]> = {
  1: [
    { id: 'cs101', name: 'Programming in C', code: 'CS101', credits: 4, type: 'theory' },
    { id: 'ma101', name: 'Mathematics I', code: 'MA101', credits: 4, type: 'theory' },
    { id: 'ph101', name: 'Physics', code: 'PH101', credits: 4, type: 'theory' },
    { id: 'en101', name: 'English', code: 'EN101', credits: 3, type: 'theory' },
    { id: 'cs102', name: 'C Lab', code: 'CS102', credits: 1, type: 'lab' },
    { id: 'ph102', name: 'Physics Lab', code: 'PH102', credits: 1, type: 'lab' }
  ],
  2: [
    { id: 'cs201', name: 'Data Structures', code: 'CS201', credits: 4, type: 'theory' },
    { id: 'ma201', name: 'Mathematics II', code: 'MA201', credits: 4, type: 'theory' },
    { id: 'ch201', name: 'Chemistry', code: 'CH201', credits: 4, type: 'theory' },
    { id: 'ee201', name: 'Electrical Engineering', code: 'EE201', credits: 3, type: 'theory' },
    { id: 'cs202', name: 'DS Lab', code: 'CS202', credits: 1, type: 'lab' },
    { id: 'ch202', name: 'Chemistry Lab', code: 'CH202', credits: 1, type: 'lab' }
  ],
  3: [
    { id: 'cs301', name: 'Object Oriented Programming', code: 'CS301', credits: 4, type: 'theory' },
    { id: 'cs302', name: 'Computer Organization', code: 'CS302', credits: 4, type: 'theory' },
    { id: 'ma301', name: 'Discrete Mathematics', code: 'MA301', credits: 4, type: 'theory' },
    { id: 'cs303', name: 'Database Systems', code: 'CS303', credits: 4, type: 'theory' },
    { id: 'cs304', name: 'OOP Lab', code: 'CS304', credits: 1, type: 'lab' },
    { id: 'cs305', name: 'Database Lab', code: 'CS305', credits: 1, type: 'lab' }
  ],
  4: [
    { id: 'cs401', name: 'Algorithms', code: 'CS401', credits: 4, type: 'theory' },
    { id: 'cs402', name: 'Operating Systems', code: 'CS402', credits: 4, type: 'theory' },
    { id: 'cs403', name: 'Computer Networks', code: 'CS403', credits: 4, type: 'theory' },
    { id: 'ma401', name: 'Probability and Statistics', code: 'MA401', credits: 4, type: 'theory' },
    { id: 'cs404', name: 'Algorithms Lab', code: 'CS404', credits: 1, type: 'lab' },
    { id: 'cs405', name: 'OS Lab', code: 'CS405', credits: 1, type: 'lab' }
  ],
  5: [
    { id: 'cs501', name: 'Software Engineering', code: 'CS501', credits: 4, type: 'theory' },
    { id: 'cs502', name: 'Theory of Computation', code: 'CS502', credits: 4, type: 'theory' },
    { id: 'cs503', name: 'Computer Graphics', code: 'CS503', credits: 4, type: 'theory' },
    { id: 'cs504', name: 'Web Technologies', code: 'CS504', credits: 4, type: 'theory' },
    { id: 'cs505', name: 'SE Lab', code: 'CS505', credits: 1, type: 'lab' },
    { id: 'cs506', name: 'Graphics Lab', code: 'CS506', credits: 1, type: 'lab' }
  ],
  6: [
    { id: 'cs601', name: 'Compiler Design', code: 'CS601', credits: 4, type: 'theory' },
    { id: 'cs602', name: 'Artificial Intelligence', code: 'CS602', credits: 4, type: 'theory' },
    { id: 'cs603', name: 'Mobile Computing', code: 'CS603', credits: 4, type: 'theory' },
    { id: 'cs604', name: 'Information Security', code: 'CS604', credits: 4, type: 'theory' },
    { id: 'cs605', name: 'Compiler Lab', code: 'CS605', credits: 1, type: 'lab' },
    { id: 'cs606', name: 'AI Lab', code: 'CS606', credits: 1, type: 'lab' }
  ],
  7: [
    { id: 'cs701', name: 'Machine Learning', code: 'CS701', credits: 4, type: 'theory' },
    { id: 'cs702', name: 'Distributed Systems', code: 'CS702', credits: 4, type: 'theory' },
    { id: 'cs703', name: 'Cloud Computing', code: 'CS703', credits: 4, type: 'theory' },
    { id: 'cs704', name: 'Cyber Security', code: 'CS704', credits: 4, type: 'theory' },
    { id: 'cs705', name: 'ML Lab', code: 'CS705', credits: 1, type: 'lab' },
    { id: 'cs706', name: 'Cloud Lab', code: 'CS706', credits: 1, type: 'lab' }
  ],
  8: [
    { id: 'cs801', name: 'Deep Learning', code: 'CS801', credits: 4, type: 'theory' },
    { id: 'cs802', name: 'Blockchain Technology', code: 'CS802', credits: 4, type: 'theory' },
    { id: 'cs803', name: 'Internet of Things', code: 'CS803', credits: 4, type: 'theory' },
    { id: 'cs804', name: 'Project Management', code: 'CS804', credits: 4, type: 'theory' },
    { id: 'cs805', name: 'Major Project', code: 'CS805', credits: 4, type: 'theory' },
    { id: 'cs806', name: 'DL Lab', code: 'CS806', credits: 1, type: 'lab' },
    { id: 'cs807', name: 'Blockchain Lab', code: 'CS807', credits: 1, type: 'lab' }
  ]
};

// Student names pool for generating diverse names
const FIRST_NAMES = [
  'Aarav', 'Vivaan', 'Aditya', 'Vihaan', 'Arjun', 'Sai', 'Reyansh', 'Krishna', 'Ishaan', 'Shaurya',
  'Atharv', 'Rudra', 'Aadhya', 'Anaya', 'Pari', 'Fatima', 'Ira', 'Prisha', 'Anvi', 'Riya',
  'Myra', 'Sara', 'Aanya', 'Diya', 'Pihu', 'Kavya', 'Kiara', 'Avni', 'Pooja', 'Shreya',
  'Rahul', 'Rohit', 'Vikash', 'Sanjay', 'Amit', 'Nikhil', 'Karan', 'Varun', 'Ravi', 'Suresh',
  'Priya', 'Sneha', 'Anita', 'Meera', 'Neha', 'Simran', 'Divya', 'Swati', 'Rekha', 'Sunita'
];

const LAST_NAMES = [
  'Sharma', 'Patel', 'Kumar', 'Singh', 'Gupta', 'Reddy', 'Yadav', 'Nair', 'Jain', 'Agarwal',
  'Verma', 'Mishra', 'Thakur', 'Roy', 'Das', 'Ghosh', 'Iyer', 'Chopra', 'Malhotra', 'Kapoor',
  'Mehta', 'Shah', 'Bansal', 'Goyal', 'Sinha', 'Pandey', 'Tiwari', 'Saxena', 'Arora', 'Bhatia'
];

// Generate random marks with some realistic distribution
function generateRandomMarks(): { mid1: number; mid2: number; internal: number; external: number; total: number } {
  const mid1 = Math.floor(Math.random() * 15) + 15; // 15-30
  const mid2 = Math.floor(Math.random() * 15) + 15; // 15-30
  const internal = Math.round((mid1 + mid2) / 2);
  const external = Math.floor(Math.random() * 40) + 30; // 30-70
  const total = internal + external;
  
  return { mid1, mid2, internal, external, total };
}

// Generate attendance with realistic patterns
function generateAttendance(): AttendanceRecord[] {
  return ALL_SUBJECTS[8].map(subject => {
    const total = Math.floor(Math.random() * 10) + 40; // 40-50 classes
    const attendanceRate = 0.75 + Math.random() * 0.2; // 75-95% attendance
    const present = Math.floor(total * attendanceRate);
    
    return {
      subjectId: subject.id,
      present,
      total,
      percentage: Number((present / total * 100).toFixed(1))
    };
  });
}

// Generate complete semester record
function generateSemesterRecord(semester: number): SemesterRecord {
  const subjects = ALL_SUBJECTS[semester];
  const marks: MarkEntry[] = subjects.map(subject => {
    const marksData = generateRandomMarks();
    const grade = calculateGrade(marksData.total);
    
    return {
      subjectId: subject.id,
      mid1: marksData.mid1,
      mid2: marksData.mid2,
      internal: marksData.internal,
      external: marksData.external,
      total: marksData.total,
      grade
    };
  });
  
  const sgpa = calculateSGPA(marks, subjects);
  const totalCredits = subjects.reduce((sum, subject) => sum + subject.credits, 0);
  
  return {
    semester,
    subjects,
    marks,
    sgpa,
    totalCredits
  };
}

// Generate a complete student record
function generateStudent(index: number): Student {
  const firstName = FIRST_NAMES[index % FIRST_NAMES.length];
  const lastName = LAST_NAMES[Math.floor(index / FIRST_NAMES.length) % LAST_NAMES.length];
  const name = `${firstName} ${lastName}`;
  const rollNumber = `20CS${(index + 1).toString().padStart(3, '0')}`;
  
  // Generate all 8 semesters (1-7 completed, 8 in progress)
  const semesters: SemesterRecord[] = [];
  for (let sem = 1; sem <= 7; sem++) {
    semesters.push(generateSemesterRecord(sem));
  }
  
  // 8th semester - only Mid1 completed, Mid2 pending
  const eighthSemSubjects = ALL_SUBJECTS[8];
  const eighthSemMarks: MarkEntry[] = eighthSemSubjects.map(subject => {
    const mid1 = Math.floor(Math.random() * 15) + 15; // 15-30
    const grade = calculateGrade(mid1); // Temporary grade based on mid1 only
    
    return {
      subjectId: subject.id,
      mid1,
      mid2: undefined,
      internal: mid1, // Only mid1 for now
      external: 0, // Not completed yet
      total: mid1, // Only mid1 for now
      grade
    };
  });
  
  const eighthSemester: SemesterRecord = {
    semester: 8,
    subjects: eighthSemSubjects,
    marks: eighthSemMarks,
    sgpa: 0, // Will be calculated after all exams
    totalCredits: eighthSemSubjects.reduce((sum, subject) => sum + subject.credits, 0)
  };
  
  semesters.push(eighthSemester);
  
  const cgpa = calculateCGPA(semesters.slice(0, 7)); // Only completed semesters
  const currentAttendance = generateAttendance();
  
  return {
    id: `std${(index + 1).toString().padStart(3, '0')}`,
    name,
    rollNumber,
    email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@college.edu`,
    phone: `+91 ${Math.floor(Math.random() * 9000000000) + 1000000000}`,
    currentSemester: 8,
    semesters,
    currentAttendance,
    cgpa,
    credentials: {
      rollNumber: rollNumber,
      password: `${firstName.toLowerCase()}123` // firstname + 123
    }
  };
}

// Generate all 60 students
export const STUDENTS_DATABASE: Student[] = Array.from({ length: 60 }, (_, index) => 
  generateStudent(index)
);

// In-memory database simulation
class Database {
  private students: Student[] = [...STUDENTS_DATABASE];
  
  // Get all students
  getAllStudents(): Student[] {
    return this.students;
  }
  
  // Get student by ID
  getStudentById(id: string): Student | undefined {
    return this.students.find(student => student.id === id);
  }
  
  // Update student marks for 8th semester
  updateStudentMarks(studentId: string, subjectId: string, marks: { mid1?: number; mid2?: number }): boolean {
    const student = this.getStudentById(studentId);
    if (!student) return false;
    
    const eighthSem = student.semesters.find(sem => sem.semester === 8);
    if (!eighthSem) return false;
    
    const markEntry = eighthSem.marks.find(mark => mark.subjectId === subjectId);
    if (!markEntry) return false;
    
    // Update marks
    if (marks.mid1 !== undefined) markEntry.mid1 = marks.mid1;
    if (marks.mid2 !== undefined) markEntry.mid2 = marks.mid2;
    
    // Recalculate internal average
    if (markEntry.mid1 !== undefined && markEntry.mid2 !== undefined) {
      markEntry.internal = Math.round((markEntry.mid1 + markEntry.mid2) / 2);
    } else if (markEntry.mid1 !== undefined) {
      markEntry.internal = markEntry.mid1;
    }
    
    // Update total and grade (if both internal and external are available)
    markEntry.total = markEntry.internal + markEntry.external;
    markEntry.grade = calculateGrade(markEntry.total);
    
    // Recalculate SGPA if semester is complete
    if (eighthSem.marks.every(mark => mark.mid2 !== undefined)) {
      eighthSem.sgpa = calculateSGPA(eighthSem.marks, eighthSem.subjects);
      
      // Recalculate CGPA
      student.cgpa = calculateCGPA(student.semesters);
    }
    
    return true;
  }
  
  // Delete marks (set to undefined)
  deleteStudentMarks(studentId: string, subjectId: string, examType: 'mid1' | 'mid2'): boolean {
    const student = this.getStudentById(studentId);
    if (!student) return false;
    
    const eighthSem = student.semesters.find(sem => sem.semester === 8);
    if (!eighthSem) return false;
    
    const markEntry = eighthSem.marks.find(mark => mark.subjectId === subjectId);
    if (!markEntry) return false;
    
    // Delete specific exam marks
    if (examType === 'mid1') markEntry.mid1 = undefined;
    if (examType === 'mid2') markEntry.mid2 = undefined;
    
    // Recalculate internal average
    if (markEntry.mid1 !== undefined && markEntry.mid2 !== undefined) {
      markEntry.internal = Math.round((markEntry.mid1 + markEntry.mid2) / 2);
    } else if (markEntry.mid1 !== undefined) {
      markEntry.internal = markEntry.mid1;
    } else if (markEntry.mid2 !== undefined) {
      markEntry.internal = markEntry.mid2;
    } else {
      markEntry.internal = 0;
    }
    
    // Update total and grade
    markEntry.total = markEntry.internal + markEntry.external;
    markEntry.grade = calculateGrade(markEntry.total);
    
    return true;
  }
  
  // Get analytics data
  getSubjectAnalytics(semester: number): Array<{subjectId: string; subjectName: string; averageMid1: number; averageMid2: number; averageInternal: number; totalStudents: number}> {
    const subjects = ALL_SUBJECTS[semester];
    
    return subjects.map(subject => {
      const allMarks = this.students
        .map(student => student.semesters.find(sem => sem.semester === semester)?.marks.find(mark => mark.subjectId === subject.id))
        .filter(mark => mark !== undefined);
      
      const mid1Marks = allMarks.filter(mark => mark!.mid1 !== undefined).map(mark => mark!.mid1!);
      const mid2Marks = allMarks.filter(mark => mark!.mid2 !== undefined).map(mark => mark!.mid2!);
      const internalMarks = allMarks.map(mark => mark!.internal);
      
      return {
        subjectId: subject.id,
        subjectName: subject.name,
        averageMid1: mid1Marks.length > 0 ? Number((mid1Marks.reduce((sum, mark) => sum + mark, 0) / mid1Marks.length).toFixed(2)) : 0,
        averageMid2: mid2Marks.length > 0 ? Number((mid2Marks.reduce((sum, mark) => sum + mark, 0) / mid2Marks.length).toFixed(2)) : 0,
        averageInternal: Number((internalMarks.reduce((sum, mark) => sum + mark, 0) / internalMarks.length).toFixed(2)),
        totalStudents: allMarks.length
      };
    });
  }
  
  // Export students data in alphabetical order
  getStudentsAlphabetical(): Student[] {
    return [...this.students].sort((a, b) => a.name.localeCompare(b.name));
  }

  // Admin: Update total marks for any semester
  updateTotalMarks(studentId: string, semester: number, subjectId: string, internal: number, external: number): boolean {
    const student = this.getStudentById(studentId);
    if (!student) return false;

    const semesterData = student.semesters.find(sem => sem.semester === semester);
    if (!semesterData) return false;

    const markEntry = semesterData.marks.find(mark => mark.subjectId === subjectId);
    if (!markEntry) return false;

    // Update marks
    markEntry.internal = internal;
    markEntry.external = external;
    markEntry.total = internal + external;
    markEntry.grade = calculateGrade(markEntry.total);

    // If this is 8th semester, also update mid1/mid2 to reflect internal average
    if (semester === 8) {
      // Assume equal weight for mid1 and mid2
      markEntry.mid1 = Math.round(internal / 2);
      markEntry.mid2 = Math.round(internal / 2);
    }

    // Recalculate SGPA for this semester
    semesterData.sgpa = calculateSGPA(semesterData.marks, semesterData.subjects);

    // Recalculate CGPA
    student.cgpa = calculateCGPA(student.semesters);

    return true;
  }

  // Admin: Get all semesters data for a student
  getStudentAllSemesters(studentId: string): SemesterRecord[] | null {
    const student = this.getStudentById(studentId);
    return student ? student.semesters : null;
  }

  // Admin: Get marks summary for all students in a specific semester
  getSemesterSummary(semester: number): Array<{
    studentId: string;
    studentName: string;
    rollNumber: string;
    marks: MarkEntry[];
    sgpa: number;
  }> {
    return this.students.map(student => {
      const semesterData = student.semesters.find(sem => sem.semester === semester);
      return {
        studentId: student.id,
        studentName: student.name,
        rollNumber: student.rollNumber,
        marks: semesterData?.marks || [],
        sgpa: semesterData?.sgpa || 0
      };
    });
  }

  // Admin: Get complete academic overview
  getAcademicOverview(): {
    totalStudents: number;
    averageCGPA: number;
    semesterAverages: Array<{ semester: number; averageSGPA: number }>;
    gradeDistribution: Record<string, number>;
  } {
    const totalStudents = this.students.length;
    const averageCGPA = this.students.reduce((sum, student) => sum + student.cgpa, 0) / totalStudents;

    // Calculate semester averages
    const semesterAverages = [];
    for (let sem = 1; sem <= 8; sem++) {
      const validSGPAs = this.students
        .map(student => student.semesters.find(s => s.semester === sem)?.sgpa)
        .filter(sgpa => sgpa && sgpa > 0);

      const averageSGPA = validSGPAs.length > 0
        ? validSGPAs.reduce((sum, sgpa) => sum + sgpa!, 0) / validSGPAs.length
        : 0;

      semesterAverages.push({ semester: sem, averageSGPA: Number(averageSGPA.toFixed(2)) });
    }

    // Calculate grade distribution (based on CGPA)
    const gradeDistribution: Record<string, number> = {
      'O (9.5-10)': 0,
      'A+ (8.5-9.49)': 0,
      'A (7.5-8.49)': 0,
      'B+ (6.5-7.49)': 0,
      'B (5.5-6.49)': 0,
      'C (Below 5.5)': 0
    };

    this.students.forEach(student => {
      const cgpa = student.cgpa;
      if (cgpa >= 9.5) gradeDistribution['O (9.5-10)']++;
      else if (cgpa >= 8.5) gradeDistribution['A+ (8.5-9.49)']++;
      else if (cgpa >= 7.5) gradeDistribution['A (7.5-8.49)']++;
      else if (cgpa >= 6.5) gradeDistribution['B+ (6.5-7.49)']++;
      else if (cgpa >= 5.5) gradeDistribution['B (5.5-6.49)']++;
      else gradeDistribution['C (Below 5.5)']++;
    });

    return {
      totalStudents,
      averageCGPA: Number(averageCGPA.toFixed(2)),
      semesterAverages,
      gradeDistribution
    };
  }
}

// Export singleton database instance
export const database = new Database();
