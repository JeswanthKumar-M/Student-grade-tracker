import { Student, Subject, MarkEntry, SemesterRecord, AttendanceRecord, calculateGrade, calculateSGPA, calculateCGPA } from './types';

export const SUBJECTS_8TH_SEM: Subject[] = [
  { id: 'cs801', name: 'Machine Learning', code: 'CS801', credits: 4, type: 'theory' },
  { id: 'cs802', name: 'Software Engineering', code: 'CS802', credits: 4, type: 'theory' },
  { id: 'cs803', name: 'Distributed Systems', code: 'CS803', credits: 4, type: 'theory' },
  { id: 'cs804', name: 'Computer Networks', code: 'CS804', credits: 4, type: 'theory' },
  { id: 'cs805', name: 'Database Systems', code: 'CS805', credits: 4, type: 'theory' },
  { id: 'cs806', name: 'ML Lab', code: 'CS806', credits: 1, type: 'lab' },
  { id: 'cs807', name: 'SE Lab', code: 'CS807', credits: 1, type: 'lab' }
];

export const SAMPLE_STUDENT: Student = {
  id: 'std001',
  name: 'Arjun Sharma',
  rollNumber: '20CS001',
  email: 'arjun.sharma@college.edu',
  phone: '+91 9876543210',
  currentSemester: 8,
  semesters: [
    {
      semester: 1,
      subjects: [
        { id: 'cs101', name: 'Programming in C', code: 'CS101', credits: 4, type: 'theory' },
        { id: 'cs102', name: 'Mathematics I', code: 'MA101', credits: 4, type: 'theory' },
        { id: 'cs103', name: 'Physics', code: 'PH101', credits: 4, type: 'theory' },
        { id: 'cs104', name: 'English', code: 'EN101', credits: 3, type: 'theory' },
        { id: 'cs105', name: 'C Lab', code: 'CS102', credits: 1, type: 'lab' }
      ],
      marks: [
        { subjectId: 'cs101', internal: 28, external: 67, total: 95, grade: 'O' },
        { subjectId: 'cs102', internal: 25, external: 58, total: 83, grade: 'A+' },
        { subjectId: 'cs103', internal: 24, external: 52, total: 76, grade: 'A' },
        { subjectId: 'cs104', internal: 26, external: 48, total: 74, grade: 'A' },
        { subjectId: 'cs105', internal: 29, external: 66, total: 95, grade: 'O' }
      ],
      sgpa: 8.75,
      totalCredits: 16
    },
    {
      semester: 7,
      subjects: [
        { id: 'cs701', name: 'Artificial Intelligence', code: 'CS701', credits: 4, type: 'theory' },
        { id: 'cs702', name: 'Compiler Design', code: 'CS702', credits: 4, type: 'theory' },
        { id: 'cs703', name: 'Computer Graphics', code: 'CS703', credits: 4, type: 'theory' },
        { id: 'cs704', name: 'Mobile Computing', code: 'CS704', credits: 4, type: 'theory' },
        { id: 'cs705', name: 'AI Lab', code: 'CS705', credits: 1, type: 'lab' }
      ],
      marks: [
        { subjectId: 'cs701', internal: 27, external: 65, total: 92, grade: 'O' },
        { subjectId: 'cs702', internal: 26, external: 59, total: 85, grade: 'A+' },
        { subjectId: 'cs703', internal: 24, external: 54, total: 78, grade: 'A' },
        { subjectId: 'cs704', internal: 25, external: 57, total: 82, grade: 'A+' },
        { subjectId: 'cs705', internal: 28, external: 64, total: 92, grade: 'O' }
      ],
      sgpa: 8.94,
      totalCredits: 17
    }
  ],
  currentAttendance: [
    { subjectId: 'cs801', present: 42, total: 45, percentage: 93.3 },
    { subjectId: 'cs802', present: 38, total: 42, percentage: 90.5 },
    { subjectId: 'cs803', present: 35, total: 40, percentage: 87.5 },
    { subjectId: 'cs804', present: 44, total: 46, percentage: 95.7 },
    { subjectId: 'cs805', present: 36, total: 41, percentage: 87.8 },
    { subjectId: 'cs806', present: 18, total: 20, percentage: 90.0 },
    { subjectId: 'cs807', present: 19, total: 20, percentage: 95.0 }
  ],
  cgpa: 8.84
};

// Current 8th semester with only Mid1 completed
export const CURRENT_8TH_SEM_MARKS: MarkEntry[] = [
  { subjectId: 'cs801', mid1: 25, internal: 25, external: 0, total: 25, grade: 'F' },
  { subjectId: 'cs802', mid1: 23, internal: 23, external: 0, total: 23, grade: 'F' },
  { subjectId: 'cs803', mid1: 27, internal: 27, external: 0, total: 27, grade: 'F' },
  { subjectId: 'cs804', mid1: 26, internal: 26, external: 0, total: 26, grade: 'F' },
  { subjectId: 'cs805', mid1: 24, internal: 24, external: 0, total: 24, grade: 'F' },
  { subjectId: 'cs806', mid1: 28, internal: 28, external: 0, total: 28, grade: 'C' },
  { subjectId: 'cs807', mid1: 29, internal: 29, external: 0, total: 29, grade: 'C' }
];

// Generate more sample students
export const SAMPLE_STUDENTS: Student[] = Array.from({ length: 60 }, (_, i) => {
  const names = [
    'Arjun Sharma', 'Priya Patel', 'Rahul Kumar', 'Sneha Singh', 'Vikash Gupta',
    'Anita Reddy', 'Sanjay Yadav', 'Kavya Nair', 'Rohit Jain', 'Meera Agarwal',
    'Amit Verma', 'Shreya Mishra', 'Karan Thakur', 'Pooja Sharma', 'Nikhil Roy'
  ];
  
  const rollNumber = `20CS${(i + 1).toString().padStart(3, '0')}`;
  const name = names[i % names.length] + (i > 14 ? ` ${Math.floor(i/15) + 1}` : '');
  
  return {
    ...SAMPLE_STUDENT,
    id: `std${(i + 1).toString().padStart(3, '0')}`,
    name,
    rollNumber,
    email: `${name.toLowerCase().replace(' ', '.')}@college.edu`,
    cgpa: Number((7.5 + Math.random() * 2).toFixed(2))
  };
});

export const MOCK_USER = {
  id: 'user001',
  role: 'student' as const,
  name: 'Arjun Sharma',
  email: 'arjun.sharma@college.edu',
  studentId: 'std001'
};
