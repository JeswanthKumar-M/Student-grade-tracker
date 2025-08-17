import "dotenv/config";
import express from "express";
import cors from "cors";
import { handleDemo } from "./routes/demo";
import {
  getAllStudents,
  getStudentsAlphabetical,
  getStudentById,
  updateStudentMarks,
  deleteStudentMarks,
  getSubjectAnalytics,
  getSubjectsBySemester,
  exportMarksData
} from "./routes/students";
import {
  studentLogin,
  teacherLogin,
  adminLogin,
  logout,
  verifyStudent,
  getTestCredentials,
  debugStudent
} from "./routes/auth";
import {
  getAcademicOverview,
  getAllStudentsComplete,
  getSemesterSummary,
  updateTotalMarks,
  getStudentAcademicRecord,
  getGradeAnalysis,
  bulkUpdateMarks
} from "./routes/admin";

export function createServer() {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Example API routes
  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  app.get("/api/demo", handleDemo);

  // Authentication API routes
  app.post("/api/auth/student/login", studentLogin);
  app.post("/api/auth/teacher/login", teacherLogin);
  app.post("/api/auth/admin/login", adminLogin);
  app.post("/api/auth/logout", logout);
  app.post("/api/auth/verify-student", verifyStudent);
  app.get("/api/auth/test-credentials", getTestCredentials);
  app.get("/api/auth/debug/:rollNumber", debugStudent);

  // Admin/Exam Branch API routes
  app.get("/api/admin/overview", getAcademicOverview);
  app.get("/api/admin/students", getAllStudentsComplete);
  app.get("/api/admin/semester/:semester", getSemesterSummary);
  app.put("/api/admin/marks/:studentId/:semester/:subjectId", updateTotalMarks);
  app.get("/api/admin/student/:studentId", getStudentAcademicRecord);
  app.get("/api/admin/grades", getGradeAnalysis);
  app.post("/api/admin/bulk-update", bulkUpdateMarks);

  // Student management API routes
  app.get("/api/students", getAllStudents);
  app.get("/api/students/alphabetical", getStudentsAlphabetical);
  app.get("/api/students/:id", getStudentById);
  app.put("/api/students/:studentId/marks/:subjectId", updateStudentMarks);
  app.delete("/api/students/:studentId/marks/:subjectId", deleteStudentMarks);
  app.get("/api/analytics/subjects", getSubjectAnalytics);
  app.get("/api/subjects/:semester", getSubjectsBySemester);
  app.get("/api/export/marks", exportMarksData);

  return app;
}
