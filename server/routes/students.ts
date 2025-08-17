import { RequestHandler } from "express";
import { database, ALL_SUBJECTS } from "../../shared/database.js";

// Get all students
export const getAllStudents: RequestHandler = (req, res) => {
  try {
    const students = database.getAllStudents();
    res.json({ success: true, data: students });
  } catch (error) {
    res.status(500).json({ success: false, error: "Failed to fetch students" });
  }
};

// Get students in alphabetical order
export const getStudentsAlphabetical: RequestHandler = (req, res) => {
  try {
    const students = database.getStudentsAlphabetical();
    res.json({ success: true, data: students });
  } catch (error) {
    res.status(500).json({ success: false, error: "Failed to fetch students" });
  }
};

// Get single student by ID
export const getStudentById: RequestHandler = (req, res) => {
  try {
    const { id } = req.params;
    const student = database.getStudentById(id);
    
    if (!student) {
      return res.status(404).json({ success: false, error: "Student not found" });
    }
    
    res.json({ success: true, data: student });
  } catch (error) {
    res.status(500).json({ success: false, error: "Failed to fetch student" });
  }
};

// Update student marks for 8th semester
export const updateStudentMarks: RequestHandler = (req, res) => {
  try {
    const { studentId, subjectId } = req.params;
    const { mid1, mid2 } = req.body;
    
    // Validate marks
    if (mid1 !== undefined && (mid1 < 0 || mid1 > 30)) {
      return res.status(400).json({ success: false, error: "Mid1 marks must be between 0 and 30" });
    }
    
    if (mid2 !== undefined && (mid2 < 0 || mid2 > 30)) {
      return res.status(400).json({ success: false, error: "Mid2 marks must be between 0 and 30" });
    }
    
    const success = database.updateStudentMarks(studentId, subjectId, { mid1, mid2 });
    
    if (!success) {
      return res.status(404).json({ success: false, error: "Student or subject not found" });
    }
    
    // Return updated student data
    const updatedStudent = database.getStudentById(studentId);
    res.json({ success: true, data: updatedStudent });
  } catch (error) {
    res.status(500).json({ success: false, error: "Failed to update marks" });
  }
};

// Delete student marks for 8th semester
export const deleteStudentMarks: RequestHandler = (req, res) => {
  try {
    const { studentId, subjectId } = req.params;
    const { examType } = req.body; // 'mid1' or 'mid2'
    
    if (!examType || !['mid1', 'mid2'].includes(examType)) {
      return res.status(400).json({ success: false, error: "Invalid exam type. Must be 'mid1' or 'mid2'" });
    }
    
    const success = database.deleteStudentMarks(studentId, subjectId, examType);
    
    if (!success) {
      return res.status(404).json({ success: false, error: "Student or subject not found" });
    }
    
    // Return updated student data
    const updatedStudent = database.getStudentById(studentId);
    res.json({ success: true, data: updatedStudent });
  } catch (error) {
    res.status(500).json({ success: false, error: "Failed to delete marks" });
  }
};

// Get subject analytics for 8th semester
export const getSubjectAnalytics: RequestHandler = (req, res) => {
  try {
    const semester = 8; // Focus on 8th semester for teacher
    const analytics = database.getSubjectAnalytics(semester);
    res.json({ success: true, data: analytics });
  } catch (error) {
    res.status(500).json({ success: false, error: "Failed to fetch analytics" });
  }
};

// Get all subjects for a semester
export const getSubjectsBySemester: RequestHandler = (req, res) => {
  try {
    const { semester } = req.params;
    const semesterNum = parseInt(semester);
    
    if (!semesterNum || semesterNum < 1 || semesterNum > 8) {
      return res.status(400).json({ success: false, error: "Invalid semester number" });
    }
    
    const subjects = ALL_SUBJECTS[semesterNum];
    res.json({ success: true, data: subjects });
  } catch (error) {
    res.status(500).json({ success: false, error: "Failed to fetch subjects" });
  }
};

// Export marks data for download
export const exportMarksData: RequestHandler = (req, res) => {
  try {
    const students = database.getStudentsAlphabetical();
    const semester = 8;
    
    const exportData = students.map(student => {
      const semesterData = student.semesters.find(sem => sem.semester === semester);
      const marksData: any = {
        rollNumber: student.rollNumber,
        name: student.name,
        email: student.email
      };
      
      if (semesterData) {
        semesterData.subjects.forEach(subject => {
          const marks = semesterData.marks.find(m => m.subjectId === subject.id);
          if (marks) {
            marksData[`${subject.code}_Mid1`] = marks.mid1 || 0;
            marksData[`${subject.code}_Mid2`] = marks.mid2 || 0;
            marksData[`${subject.code}_Internal`] = marks.internal;
          }
        });
      }
      
      return marksData;
    });
    
    res.json({ success: true, data: exportData });
  } catch (error) {
    res.status(500).json({ success: false, error: "Failed to export data" });
  }
};
