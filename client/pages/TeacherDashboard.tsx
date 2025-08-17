import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Users, BookOpen, TrendingUp, Download, Edit, Trash2, Save, X, FileText, BarChart, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from '@/hooks/use-toast';
import { Student, Subject } from '@shared/types';

interface EditingMarks {
  studentId: string;
  subjectId: string;
  mid1?: number;
  mid2?: number;
}

interface SubjectAnalytics {
  subjectId: string;
  subjectName: string;
  averageMid1: number;
  averageMid2: number;
  averageInternal: number;
  totalStudents: number;
}

export default function TeacherDashboard() {
  const [students, setStudents] = useState<Student[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [analytics, setAnalytics] = useState<SubjectAnalytics[]>([]);
  const [editingMarks, setEditingMarks] = useState<EditingMarks | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);

  // Fetch all data function
  const fetchData = async () => {
    try {
      const [studentsRes, subjectsRes, analyticsRes] = await Promise.all([
        fetch('/api/students'),
        fetch('/api/subjects/8'),
        fetch('/api/analytics/subjects')
      ]);

      const studentsData = await studentsRes.json();
      const subjectsData = await subjectsRes.json();
      const analyticsData = await analyticsRes.json();

      if (studentsData.success) setStudents(studentsData.data);
      if (subjectsData.success) setSubjects(subjectsData.data);
      if (analyticsData.success) setAnalytics(analyticsData.data);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Fetch all data on component mount and set up real-time listeners
  useEffect(() => {
    fetchData();

    // Listen for marks updates from other sources (like admin dashboard)
    const handleExternalMarksUpdate = (event: any) => {
      // Silently refresh data when external updates occur
      fetchData();
    };

    // Set up polling for additional real-time updates every 30 seconds
    const interval = setInterval(() => {
      fetchData();
    }, 30000);

    window.addEventListener('marksUpdated', handleExternalMarksUpdate);

    return () => {
      clearInterval(interval);
      window.removeEventListener('marksUpdated', handleExternalMarksUpdate);
    };
  }, []);

  // Update marks
  const handleUpdateMarks = async (studentId: string, subjectId: string, marks: { mid1?: number; mid2?: number }) => {
    try {
      const response = await fetch(`/api/students/${studentId}/marks/${subjectId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(marks)
      });

      const result = await response.json();
      
      if (result.success) {
        // Update local state
        setStudents(prev => prev.map(student => 
          student.id === studentId ? result.data : student
        ));
        
        toast({
          title: "Success",
          description: "Marks updated successfully",
        });

        // Broadcast update event for real-time sync
        window.dispatchEvent(new CustomEvent('marksUpdated', {
          detail: { studentId, subjectId, marks }
        }));

        // Refresh analytics
        const analyticsRes = await fetch('/api/analytics/subjects');
        const analyticsData = await analyticsRes.json();
        if (analyticsData.success) setAnalytics(analyticsData.data);
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update marks",
        variant: "destructive",
      });
    }
  };

  // Delete marks
  const handleDeleteMarks = async (studentId: string, subjectId: string, examType: 'mid1' | 'mid2') => {
    try {
      const response = await fetch(`/api/students/${studentId}/marks/${subjectId}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ examType })
      });

      const result = await response.json();
      
      if (result.success) {
        setStudents(prev => prev.map(student => 
          student.id === studentId ? result.data : student
        ));
        
        toast({
          title: "Success",
          description: `${examType} marks deleted successfully`,
        });

        // Broadcast update event for real-time sync
        window.dispatchEvent(new CustomEvent('marksUpdated', {
          detail: { studentId, subjectId, examType: 'deleted' }
        }));

        // Refresh analytics
        const analyticsRes = await fetch('/api/analytics/subjects');
        const analyticsData = await analyticsRes.json();
        if (analyticsData.success) setAnalytics(analyticsData.data);
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete marks",
        variant: "destructive",
      });
    }
  };

  // Export marks
  const handleExportMarks = async () => {
    try {
      const response = await fetch('/api/export/marks');
      const result = await response.json();
      
      if (result.success) {
        // Convert to CSV and download
        const csvContent = convertToCSV(result.data);
        downloadCSV(csvContent, 'student_marks_8th_semester.csv');
        
        toast({
          title: "Success",
          description: "Marks exported successfully",
        });
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to export marks",
        variant: "destructive",
      });
    }
  };

  // Helper functions
  const convertToCSV = (data: any[]) => {
    if (data.length === 0) return '';
    
    const headers = Object.keys(data[0]);
    const csvRows = [
      headers.join(','),
      ...data.map(row => headers.map(header => `"${row[header] || ''}"`).join(','))
    ];
    
    return csvRows.join('\n');
  };

  const downloadCSV = (csv: string, filename: string) => {
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('hidden', '');
    a.setAttribute('href', url);
    a.setAttribute('download', filename);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleLogout = () => {
    localStorage.removeItem('teacherAuth');
    toast({
      title: "Logged Out",
      description: "You have been logged out successfully",
    });
    window.location.href = '/';
  };

  const getCurrentSemesterMarks = (student: Student) => {
    return student.semesters.find(sem => sem.semester === 8)?.marks || [];
  };

  const getSubjectName = (subjectId: string) => {
    return subjects.find(sub => sub.id === subjectId)?.name || subjectId;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-green-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-green-600 mx-auto"></div>
          <p className="mt-4 text-slate-600">Loading student data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-green-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-slate-200 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link to="/">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Home
                </Button>
              </Link>
              <div className="flex items-center space-x-3">
                <div className="bg-gradient-to-br from-green-600 to-green-700 p-2 rounded-xl">
                  <Users className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-slate-800">Class Teacher Portal</h1>
                  <p className="text-sm text-slate-600">8th Semester Management</p>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Button onClick={handleExportMarks} className="bg-green-600 hover:bg-green-700">
                <Download className="w-4 h-4 mr-2" />
                Export Marks
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
              <Badge variant="outline" className="text-sm">
                {students.length} Students
              </Badge>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Quick Stats */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="p-4 text-center">
              <Users className="w-8 h-8 mx-auto mb-2 text-green-600" />
              <div className="text-2xl font-bold text-slate-800">{students.length}</div>
              <p className="text-sm text-slate-600">Total Students</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <BookOpen className="w-8 h-8 mx-auto mb-2 text-blue-600" />
              <div className="text-2xl font-bold text-slate-800">{subjects.length}</div>
              <p className="text-sm text-slate-600">Subjects</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <TrendingUp className="w-8 h-8 mx-auto mb-2 text-purple-600" />
              <div className="text-2xl font-bold text-slate-800">
                {analytics.length > 0 ? analytics.reduce((sum, sub) => sum + sub.averageInternal, 0) / analytics.length : 0}
              </div>
              <p className="text-sm text-slate-600">Avg. Internal Marks</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <BarChart className="w-8 h-8 mx-auto mb-2 text-orange-600" />
              <div className="text-2xl font-bold text-slate-800">8</div>
              <p className="text-sm text-slate-600">Current Semester</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="students" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="students">Student Records</TabsTrigger>
            <TabsTrigger value="marks">Marks Management</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          {/* Students Tab */}
          <TabsContent value="students" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Users className="w-5 h-5" />
                  <span>All Students Overview</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4">
                  {students.map((student) => (
                    <div key={student.id} className="p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                            <span className="text-green-600 font-semibold">
                              {student.name.split(' ').map(n => n[0]).join('')}
                            </span>
                          </div>
                          <div>
                            <h3 className="font-semibold text-slate-800">{student.name}</h3>
                            <p className="text-sm text-slate-600">{student.rollNumber} • {student.email}</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-4">
                          <div className="text-right">
                            <p className="text-lg font-bold text-slate-800">{student.cgpa}</p>
                            <p className="text-xs text-slate-500">CGPA</p>
                          </div>
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button variant="outline" size="sm" onClick={() => setSelectedStudent(student)}>
                                <FileText className="w-4 h-4 mr-2" />
                                View Details
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                              <DialogHeader>
                                <DialogTitle>{student.name} - Academic Records</DialogTitle>
                              </DialogHeader>
                              {selectedStudent && (
                                <div className="space-y-6">
                                  {/* Student Info */}
                                  <div className="grid md:grid-cols-2 gap-4 p-4 bg-slate-50 rounded-lg">
                                    <div>
                                      <p><strong>Roll Number:</strong> {selectedStudent.rollNumber}</p>
                                      <p><strong>Email:</strong> {selectedStudent.email}</p>
                                    </div>
                                    <div>
                                      <p><strong>Phone:</strong> {selectedStudent.phone}</p>
                                      <p><strong>CGPA:</strong> {selectedStudent.cgpa}</p>
                                    </div>
                                  </div>
                                  
                                  {/* Semester-wise SGPA */}
                                  <div>
                                    <h4 className="font-semibold mb-3">Semester-wise SGPA</h4>
                                    <div className="grid grid-cols-4 gap-2">
                                      {selectedStudent.semesters.map(sem => (
                                        <div key={sem.semester} className="p-2 bg-slate-100 rounded text-center">
                                          <p className="text-xs text-slate-600">Sem {sem.semester}</p>
                                          <p className="font-semibold">{sem.sgpa || 'In Progress'}</p>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                  
                                  {/* Current Semester Attendance */}
                                  <div>
                                    <h4 className="font-semibold mb-3">Current Semester Attendance</h4>
                                    <div className="grid md:grid-cols-2 gap-2">
                                      {selectedStudent.currentAttendance.map(att => (
                                        <div key={att.subjectId} className="p-2 border rounded">
                                          <p className="text-sm font-medium">{getSubjectName(att.subjectId)}</p>
                                          <p className="text-sm text-slate-600">
                                            {att.present}/{att.total} ({att.percentage.toFixed(1)}%)
                                          </p>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                              )}
                            </DialogContent>
                          </Dialog>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Marks Management Tab */}
          <TabsContent value="marks" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Edit className="w-5 h-5" />
                  <span>8th Semester Marks Management</span>
                  <Badge variant="secondary">Mid1 & Mid2</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Roll No</TableHead>
                        <TableHead>Student Name</TableHead>
                        {subjects.map(subject => (
                          <TableHead key={subject.id} className="text-center min-w-[120px]">
                            {subject.code}
                            <br />
                            <span className="text-xs text-slate-500">Mid1 | Mid2</span>
                          </TableHead>
                        ))}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {students.map(student => {
                        const currentMarks = getCurrentSemesterMarks(student);
                        return (
                          <TableRow key={student.id}>
                            <TableCell className="font-medium">{student.rollNumber}</TableCell>
                            <TableCell>{student.name}</TableCell>
                            {subjects.map(subject => {
                              const marks = currentMarks.find(m => m.subjectId === subject.id);
                              const isEditing = editingMarks?.studentId === student.id && editingMarks?.subjectId === subject.id;
                              
                              return (
                                <TableCell key={subject.id} className="text-center">
                                  {isEditing ? (
                                    <div className="space-y-2">
                                      <div className="flex space-x-1">
                                        <Input
                                          type="number"
                                          min="0"
                                          max="30"
                                          className="w-16 h-8 text-xs"
                                          defaultValue={marks?.mid1 || ''}
                                          onChange={(e) => setEditingMarks(prev => prev ? {
                                            ...prev,
                                            mid1: e.target.value ? parseInt(e.target.value) : undefined
                                          } : null)}
                                        />
                                        <Input
                                          type="number"
                                          min="0"
                                          max="30"
                                          className="w-16 h-8 text-xs"
                                          defaultValue={marks?.mid2 || ''}
                                          onChange={(e) => setEditingMarks(prev => prev ? {
                                            ...prev,
                                            mid2: e.target.value ? parseInt(e.target.value) : undefined
                                          } : null)}
                                        />
                                      </div>
                                      <div className="flex space-x-1">
                                        <Button
                                          size="sm"
                                          className="h-6 px-2 text-xs"
                                          onClick={() => {
                                            if (editingMarks) {
                                              handleUpdateMarks(editingMarks.studentId, editingMarks.subjectId, {
                                                mid1: editingMarks.mid1,
                                                mid2: editingMarks.mid2
                                              });
                                            }
                                            setEditingMarks(null);
                                          }}
                                        >
                                          <Save className="w-3 h-3" />
                                        </Button>
                                        <Button
                                          size="sm"
                                          variant="outline"
                                          className="h-6 px-2 text-xs"
                                          onClick={() => setEditingMarks(null)}
                                        >
                                          <X className="w-3 h-3" />
                                        </Button>
                                      </div>
                                    </div>
                                  ) : (
                                    <div className="space-y-1">
                                      <div className="flex justify-center space-x-2 text-sm">
                                        <span className={marks?.mid1 ? 'text-slate-800' : 'text-slate-400'}>
                                          {marks?.mid1 || '-'}
                                        </span>
                                        <span>|</span>
                                        <span className={marks?.mid2 ? 'text-slate-800' : 'text-slate-400'}>
                                          {marks?.mid2 || '-'}
                                        </span>
                                      </div>
                                      <div className="flex justify-center space-x-1">
                                        <Button
                                          size="sm"
                                          variant="outline"
                                          className="h-6 px-2 text-xs"
                                          onClick={() => setEditingMarks({
                                            studentId: student.id,
                                            subjectId: subject.id,
                                            mid1: marks?.mid1,
                                            mid2: marks?.mid2
                                          })}
                                        >
                                          <Edit className="w-3 h-3" />
                                        </Button>
                                        {(marks?.mid1 || marks?.mid2) && (
                                          <Button
                                            size="sm"
                                            variant="outline"
                                            className="h-6 px-2 text-xs text-red-600 hover:text-red-700"
                                            onClick={() => {
                                              if (marks?.mid1) handleDeleteMarks(student.id, subject.id, 'mid1');
                                              if (marks?.mid2) handleDeleteMarks(student.id, subject.id, 'mid2');
                                            }}
                                          >
                                            <Trash2 className="w-3 h-3" />
                                          </Button>
                                        )}
                                      </div>
                                    </div>
                                  )}
                                </TableCell>
                              );
                            })}
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <BarChart className="w-5 h-5" />
                  <span>Subject Performance Analytics</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4">
                  {analytics.map(subject => (
                    <div key={subject.subjectId} className="p-4 border border-slate-200 rounded-lg">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-semibold text-slate-800">{subject.subjectName}</h3>
                        <Badge variant="outline">{subject.totalStudents} students</Badge>
                      </div>
                      <div className="grid md:grid-cols-3 gap-4">
                        <div className="text-center p-3 bg-blue-50 rounded">
                          <p className="text-2xl font-bold text-blue-600">{subject.averageMid1.toFixed(1)}</p>
                          <p className="text-sm text-slate-600">Avg Mid1</p>
                        </div>
                        <div className="text-center p-3 bg-green-50 rounded">
                          <p className="text-2xl font-bold text-green-600">{subject.averageMid2.toFixed(1)}</p>
                          <p className="text-sm text-slate-600">Avg Mid2</p>
                        </div>
                        <div className="text-center p-3 bg-purple-50 rounded">
                          <p className="text-2xl font-bold text-purple-600">{subject.averageInternal.toFixed(1)}</p>
                          <p className="text-sm text-slate-600">Avg Internal</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
