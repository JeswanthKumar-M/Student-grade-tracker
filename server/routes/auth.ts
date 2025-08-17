import { RequestHandler } from "express";
import { database } from "../../shared/database.js";

// Teacher credentials (in production, this would be in a secure database)
const TEACHER_CREDENTIALS = {
  teacher: { id: 'teacher1', username: 'teacher', password: 'teacher123', name: 'Prof. Sarah Johnson' },
  classhead: { id: 'teacher2', username: 'classhead', password: 'class123', name: 'Dr. Michael Smith' }
};

// Admin credentials (in production, this would be in a secure database)
const ADMIN_CREDENTIALS = {
  admin: { id: 'admin1', username: 'admin', password: 'admin123', name: 'Exam Branch Administrator' }
};

// Student login
export const studentLogin: RequestHandler = (req, res) => {
  try {
    const { rollNumber, password } = req.body;

    if (!rollNumber || !password) {
      return res.status(400).json({ 
        success: false, 
        error: "Roll number and password are required" 
      });
    }

    // Find student by roll number
    const student = database.getAllStudents().find(s => 
      s.credentials.rollNumber === rollNumber && s.credentials.password === password
    );

    if (!student) {
      return res.status(401).json({ 
        success: false, 
        error: "Invalid roll number or password" 
      });
    }

    // Return student data (excluding credentials for security)
    const { credentials, ...studentData } = student;
    
    res.json({ 
      success: true, 
      student: studentData,
      message: "Login successful" 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: "Internal server error" 
    });
  }
};

// Teacher login
export const teacherLogin: RequestHandler = (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ 
        success: false, 
        error: "Username and password are required" 
      });
    }

    // Check teacher credentials
    const teacher = Object.values(TEACHER_CREDENTIALS).find(t => 
      t.username === username && t.password === password
    );

    if (!teacher) {
      return res.status(401).json({ 
        success: false, 
        error: "Invalid username or password" 
      });
    }

    // Return teacher data (excluding password)
    const { password: _, ...teacherData } = teacher;
    
    res.json({ 
      success: true, 
      teacher: teacherData,
      message: "Login successful" 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: "Internal server error" 
    });
  }
};

// Admin login
export const adminLogin: RequestHandler = (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        error: "Username and password are required"
      });
    }

    // Check admin credentials
    const admin = Object.values(ADMIN_CREDENTIALS).find(a =>
      a.username === username && a.password === password
    );

    if (!admin) {
      return res.status(401).json({
        success: false,
        error: "Invalid username or password"
      });
    }

    // Return admin data (excluding password)
    const { password: _, ...adminData } = admin;

    res.json({
      success: true,
      admin: adminData,
      message: "Login successful"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Internal server error"
    });
  }
};

// Logout (clear client-side storage)
export const logout: RequestHandler = (req, res) => {
  res.json({
    success: true,
    message: "Logged out successfully"
  });
};

// Verify student session
export const verifyStudent: RequestHandler = (req, res) => {
  try {
    const { studentId } = req.body;

    if (!studentId) {
      return res.status(400).json({ 
        success: false, 
        error: "Student ID is required" 
      });
    }

    const student = database.getStudentById(studentId);

    if (!student) {
      return res.status(404).json({ 
        success: false, 
        error: "Student not found" 
      });
    }

    // Return student data (excluding credentials)
    const { credentials, ...studentData } = student;
    
    res.json({ 
      success: true, 
      student: studentData 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: "Internal server error" 
    });
  }
};

// Get all student credentials (for testing - remove in production)
export const getTestCredentials: RequestHandler = (req, res) => {
  try {
    const students = database.getAllStudents().slice(0, 10); // First 10 students
    const credentials = students.map(student => ({
      rollNumber: student.rollNumber,
      name: student.name,
      password: student.credentials.password
    }));

    res.json({
      success: true,
      credentials
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Internal server error"
    });
  }
};

// Debug endpoint to check specific student
export const debugStudent: RequestHandler = (req, res) => {
  try {
    const { rollNumber } = req.params;
    const student = database.getAllStudents().find(s => s.rollNumber === rollNumber);

    if (!student) {
      return res.status(404).json({
        success: false,
        error: "Student not found"
      });
    }

    res.json({
      success: true,
      student: {
        id: student.id,
        name: student.name,
        rollNumber: student.rollNumber,
        credentials: student.credentials
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Internal server error"
    });
  }
};
