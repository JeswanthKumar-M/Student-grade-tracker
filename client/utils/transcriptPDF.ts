import jsPDF from 'jspdf';
import { Student } from '@shared/types';

export function generateTranscriptPDF(student: Student) {
  const doc = new jsPDF();
  
  // Set up the document
  const pageWidth = doc.internal.pageSize.width;
  const margin = 20;
  let currentY = 30;
  
  // Header
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('ACADEMIC TRANSCRIPT', pageWidth / 2, currentY, { align: 'center' });
  
  currentY += 15;
  doc.setFontSize(14);
  doc.text('Computer Science Engineering', pageWidth / 2, currentY, { align: 'center' });
  
  currentY += 20;
  
  // Student Information
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('STUDENT INFORMATION', margin, currentY);
  
  currentY += 10;
  doc.setFont('helvetica', 'normal');
  doc.text(`Name: ${student.name}`, margin, currentY);
  currentY += 7;
  doc.text(`Roll Number: ${student.rollNumber}`, margin, currentY);
  currentY += 7;
  doc.text(`Email: ${student.email}`, margin, currentY);
  currentY += 7;
  doc.text(`Phone: ${student.phone}`, margin, currentY);
  
  currentY += 15;
  
  // Academic Summary
  doc.setFont('helvetica', 'bold');
  doc.text('ACADEMIC SUMMARY', margin, currentY);
  
  currentY += 10;
  doc.setFont('helvetica', 'normal');
  doc.text(`Current Semester: ${student.currentSemester}`, margin, currentY);
  currentY += 7;
  doc.text(`Cumulative CGPA: ${student.cgpa}`, margin, currentY);
  
  currentY += 15;
  
  // Semester-wise Performance
  doc.setFont('helvetica', 'bold');
  doc.text('SEMESTER-WISE PERFORMANCE', margin, currentY);
  
  currentY += 10;
  
  // Table headers
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  
  const colWidths = [20, 40, 30, 25, 25, 25];
  const headers = ['Sem', 'Subject Name', 'Subject Code', 'Credits', 'Grade', 'Points'];
  
  let currentX = margin;
  headers.forEach((header, index) => {
    doc.text(header, currentX, currentY);
    currentX += colWidths[index];
  });
  
  currentY += 5;
  
  // Draw header line
  doc.line(margin, currentY, pageWidth - margin, currentY);
  currentY += 5;
  
  // Semester data
  doc.setFont('helvetica', 'normal');
  
  student.semesters.forEach((semester) => {
    if (semester.semester <= 7) { // Only show completed semesters
      // Semester header
      doc.setFont('helvetica', 'bold');
      doc.text(`Semester ${semester.semester}`, margin, currentY);
      currentY += 5;
      
      doc.setFont('helvetica', 'normal');
      
      // Check if we need a new page
      if (currentY > 250) {
        doc.addPage();
        currentY = 30;
      }
      
      semester.subjects.forEach((subject) => {
        const marks = semester.marks.find(m => m.subjectId === subject.id);
        if (marks) {
          currentX = margin;
          
          doc.text(semester.semester.toString(), currentX, currentY);
          currentX += colWidths[0];
          
          // Subject name (truncate if too long)
          const truncatedName = subject.name.length > 15 ? subject.name.substring(0, 15) + '...' : subject.name;
          doc.text(truncatedName, currentX, currentY);
          currentX += colWidths[1];
          
          doc.text(subject.code, currentX, currentY);
          currentX += colWidths[2];
          
          doc.text(subject.credits.toString(), currentX, currentY);
          currentX += colWidths[3];
          
          doc.text(marks.grade, currentX, currentY);
          currentX += colWidths[4];
          
          // Calculate grade points
          const gradeValues: Record<string, number> = {
            'O': 10, 'A+': 9, 'A': 8, 'B+': 7, 'B': 6, 'C': 5, 'F': 0
          };
          const points = (gradeValues[marks.grade] || 0) * subject.credits;
          doc.text(points.toString(), currentX, currentY);
          
          currentY += 4;
        }
      });
      
      // Semester SGPA
      doc.setFont('helvetica', 'bold');
      doc.text(`SGPA: ${semester.sgpa}`, pageWidth - 60, currentY);
      currentY += 8;
      
      // Draw line after each semester
      doc.line(margin, currentY, pageWidth - margin, currentY);
      currentY += 8;
      
      doc.setFont('helvetica', 'normal');
    }
  });
  
  // Overall CGPA
  currentY += 5;
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text(`OVERALL CGPA: ${student.cgpa}`, pageWidth - 80, currentY);
  
  // Current Semester Status
  currentY += 15;
  doc.text('CURRENT SEMESTER STATUS', margin, currentY);
  currentY += 10;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('8th Semester is currently in progress. Mid-term examinations completed.', margin, currentY);
  currentY += 5;
  doc.text('Final grades will be updated upon completion of external examinations.', margin, currentY);
  
  // Footer
  const now = new Date();
  doc.setFontSize(8);
  doc.text(`Generated on: ${now.toLocaleDateString()} ${now.toLocaleTimeString()}`, margin, doc.internal.pageSize.height - 10);
  doc.text('This is a computer-generated transcript.', pageWidth - 80, doc.internal.pageSize.height - 10);
  
  // Download the PDF
  doc.save(`${student.rollNumber}_${student.name.replace(/\s+/g, '_')}_Transcript.pdf`);
}
