import { RequestHandler } from "express";
import { database, ALL_SUBJECTS } from "../../shared/database.js";

// Get academic overview/statistics
export const getAcademicOverview: RequestHandler = (req, res) => {
  try {
    const overview = database.getAcademicOverview();
    res.json({ success: true, data: overview });
  } catch (error) {
    res.status(500).json({ success: false, error: "Failed to fetch academic overview" });
  }
};

// Get all students with their complete academic records
export const getAllStudentsComplete: RequestHandler = (req, res) => {
  try {
    const students = database.getAllStudents();
    res.json({ success: true, data: students });
  } catch (error) {
    res.status(500).json({ success: false, error: "Failed to fetch students" });
  }
};

// Get semester summary for all students
export const getSemesterSummary: RequestHandler = (req, res) => {
  try {
    const { semester } = req.params;
    const semesterNum = parseInt(semester);
    
    if (!semesterNum || semesterNum < 1 || semesterNum > 8) {
      return res.status(400).json({ success: false, error: "Invalid semester number" });
    }

    const summary = database.getSemesterSummary(semesterNum);
    const subjects = ALL_SUBJECTS[semesterNum];
    
    res.json({ success: true, data: { summary, subjects } });
  } catch (error) {
    res.status(500).json({ success: false, error: "Failed to fetch semester summary" });
  }
};

// Update total marks for any student and any semester (Admin only)
export const updateTotalMarks: RequestHandler = (req, res) => {
  try {
    const { studentId, semester, subjectId } = req.params;
    const { internal, external } = req.body;
    
    const semesterNum = parseInt(semester);
    
    // Validate input
    if (!semesterNum || semesterNum < 1 || semesterNum > 8) {
      return res.status(400).json({ success: false, error: "Invalid semester number" });
    }
    
    if (internal < 0 || internal > 30) {
      return res.status(400).json({ success: false, error: "Internal marks must be between 0 and 30" });
    }
    
    if (external < 0 || external > 70) {
      return res.status(400).json({ success: false, error: "External marks must be between 0 and 70" });
    }

    const success = database.updateTotalMarks(studentId, semesterNum, subjectId, internal, external);
    
    if (!success) {
      return res.status(404).json({ success: false, error: "Student, semester, or subject not found" });
    }

    // Get updated student data
    const updatedStudent = database.getStudentById(studentId);
    
    // Broadcast real-time update
    res.json({ 
      success: true, 
      data: updatedStudent,
      message: "Marks updated successfully. SGPA and CGPA recalculated."
    });
  } catch (error) {
    res.status(500).json({ success: false, error: "Failed to update marks" });
  }
};

// Get detailed student academic record
export const getStudentAcademicRecord: RequestHandler = (req, res) => {
  try {
    const { studentId } = req.params;
    
    const student = database.getStudentById(studentId);
    if (!student) {
      return res.status(404).json({ success: false, error: "Student not found" });
    }

    const semesters = database.getStudentAllSemesters(studentId);
    
    res.json({ 
      success: true, 
      data: {
        student: {
          id: student.id,
          name: student.name,
          rollNumber: student.rollNumber,
          email: student.email,
          currentSemester: student.currentSemester,
          cgpa: student.cgpa
        },
        semesters
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: "Failed to fetch student record" });
  }
};

// Get grade distribution analysis
export const getGradeAnalysis: RequestHandler = (req, res) => {
  try {
    const { semester } = req.query;
    
    if (semester) {
      const semesterNum = parseInt(semester as string);
      if (semesterNum < 1 || semesterNum > 8) {
        return res.status(400).json({ success: false, error: "Invalid semester number" });
      }
      
      // Get grade distribution for specific semester
      const summary = database.getSemesterSummary(semesterNum);
      const gradeDistribution: Record<string, number> = {
        'O': 0, 'A+': 0, 'A': 0, 'B+': 0, 'B': 0, 'C': 0, 'F': 0
      };
      
      summary.forEach(student => {
        student.marks.forEach(mark => {
          gradeDistribution[mark.grade]++;
        });
      });
      
      res.json({ 
        success: true, 
        data: { 
          semester: semesterNum, 
          gradeDistribution,
          totalMarks: Object.values(gradeDistribution).reduce((sum, count) => sum + count, 0)
        }
      });
    } else {
      // Get overall grade distribution
      const overview = database.getAcademicOverview();
      res.json({ 
        success: true, 
        data: { 
          overall: true,
          gradeDistribution: overview.gradeDistribution,
          totalStudents: overview.totalStudents
        }
      });
    }
  } catch (error) {
    res.status(500).json({ success: false, error: "Failed to fetch grade analysis" });
  }
};

// Bulk update marks for multiple students (batch operation)
export const bulkUpdateMarks: RequestHandler = (req, res) => {
  try {
    const { updates } = req.body; // Array of { studentId, semester, subjectId, internal, external }
    
    if (!Array.isArray(updates) || updates.length === 0) {
      return res.status(400).json({ success: false, error: "Updates array is required" });
    }

    const results = [];
    let successCount = 0;
    let errorCount = 0;

    for (const update of updates) {
      const { studentId, semester, subjectId, internal, external } = update;
      
      try {
        const success = database.updateTotalMarks(studentId, semester, subjectId, internal, external);
        if (success) {
          successCount++;
          results.push({ studentId, subjectId, status: 'success' });
        } else {
          errorCount++;
          results.push({ studentId, subjectId, status: 'error', message: 'Student/subject not found' });
        }
      } catch (error) {
        errorCount++;
        results.push({ studentId, subjectId, status: 'error', message: 'Update failed' });
      }
    }

    res.json({ 
      success: true, 
      data: {
        totalUpdates: updates.length,
        successCount,
        errorCount,
        results
      },
      message: `Bulk update completed: ${successCount} successful, ${errorCount} failed`
    });
  } catch (error) {
    res.status(500).json({ success: false, error: "Failed to perform bulk update" });
  }
};
