import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Building2, Database, Settings, BarChart3, Users, BookOpen, Edit, Save, X, TrendingUp, Award, FileText, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from '@/hooks/use-toast';
import { Student, Subject, MarkEntry } from '@shared/types';

interface AcademicOverview {
  totalStudents: number;
  averageCGPA: number;
  semesterAverages: Array<{ semester: number; averageSGPA: number }>;
  gradeDistribution: Record<string, number>;
}

interface SemesterSummary {
  studentId: string;
  studentName: string;
  rollNumber: string;
  marks: MarkEntry[];
  sgpa: number;
}

interface EditingMarks {
  studentId: string;
  subjectId: string;
  semester: number;
  internal: number;
  external: number;
}

export default function AdminDashboard() {
  const [overview, setOverview] = useState<AcademicOverview | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedSemester, setSelectedSemester] = useState(1);
  const [semesterData, setSemesterData] = useState<{ summary: SemesterSummary[]; subjects: Subject[] } | null>(null);
  const [editingMarks, setEditingMarks] = useState<EditingMarks | null>(null);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [loading, setLoading] = useState(true);

  // Fetch academic overview
  useEffect(() => {
    const fetchOverview = async () => {
      try {
        const response = await fetch('/api/admin/overview');
        const result = await response.json();
        if (result.success) {
          setOverview(result.data);
        }
      } catch (error) {
        console.error('Failed to fetch overview:', error);
      }
    };

    fetchOverview();
  }, []);

  // Fetch all students
  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const response = await fetch('/api/admin/students');
        const result = await response.json();
        if (result.success) {
          setStudents(result.data);
        }
      } catch (error) {
        console.error('Failed to fetch students:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStudents();
  }, []);

  // Fetch semester data when semester changes
  useEffect(() => {
    const fetchSemesterData = async () => {
      try {
        const response = await fetch(`/api/admin/semester/${selectedSemester}`);
        const result = await response.json();
        if (result.success) {
          setSemesterData(result.data);
        }
      } catch (error) {
        console.error('Failed to fetch semester data:', error);
      }
    };

    fetchSemesterData();
  }, [selectedSemester]);

  // Update total marks
  const handleUpdateMarks = async () => {
    if (!editingMarks) return;

    try {
      const response = await fetch(
        `/api/admin/marks/${editingMarks.studentId}/${editingMarks.semester}/${editingMarks.subjectId}`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            internal: editingMarks.internal,
            external: editingMarks.external
          })
        }
      );

      const result = await response.json();

      if (result.success) {
        // Update local state
        setStudents(prev => prev.map(student => 
          student.id === editingMarks.studentId ? result.data : student
        ));

        // Refresh semester data
        const semesterResponse = await fetch(`/api/admin/semester/${selectedSemester}`);
        const semesterResult = await semesterResponse.json();
        if (semesterResult.success) {
          setSemesterData(semesterResult.data);
        }

        // Refresh overview
        const overviewResponse = await fetch('/api/admin/overview');
        const overviewResult = await overviewResponse.json();
        if (overviewResult.success) {
          setOverview(overviewResult.data);
        }

        // Broadcast real-time update
        window.dispatchEvent(new CustomEvent('marksUpdated', { 
          detail: { studentId: editingMarks.studentId, subjectId: editingMarks.subjectId, semester: editingMarks.semester } 
        }));

        toast({
          title: "Marks Updated",
          description: result.message,
        });

        setEditingMarks(null);
      } else {
        toast({
          title: "Error",
          description: result.error,
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update marks",
        variant: "destructive",
      });
    }
  };

  const getSubjectName = (subjectId: string) => {
    return semesterData?.subjects.find(sub => sub.id === subjectId)?.name || subjectId;
  };

  const getGradeColor = (grade: string) => {
    switch (grade) {
      case 'O': return 'bg-green-500';
      case 'A+': return 'bg-blue-500';
      case 'A': return 'bg-blue-400';
      case 'B+': return 'bg-yellow-500';
      case 'B': return 'bg-yellow-400';
      case 'C': return 'bg-orange-500';
      case 'F': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminAuth');
    toast({
      title: "Logged Out",
      description: "You have been logged out successfully",
    });
    window.location.href = '/';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-purple-600 mx-auto"></div>
          <p className="mt-4 text-slate-600">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-purple-50">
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
                <div className="bg-gradient-to-br from-purple-600 to-purple-700 p-2 rounded-xl">
                  <Building2 className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-slate-800">Exam Branch Portal</h1>
                  <p className="text-sm text-slate-600">Administrative Dashboard</p>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
              <Badge variant="outline" className="text-sm">
                {students.length} Total Students
              </Badge>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Academic Overview */}
        {overview && (
          <div className="grid md:grid-cols-2 gap-4 mb-8">
            <Card>
              <CardContent className="p-4 text-center">
                <Users className="w-8 h-8 mx-auto mb-2 text-purple-600" />
                <div className="text-2xl font-bold text-slate-800">{overview.totalStudents}</div>
                <p className="text-sm text-slate-600">Total Students</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <Award className="w-8 h-8 mx-auto mb-2 text-green-600" />
                <div className="text-2xl font-bold text-slate-800">{overview.averageCGPA}</div>
                <p className="text-sm text-slate-600">Average CGPA</p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Main Content Tabs */}
        <Tabs defaultValue="students" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="students">All Students</TabsTrigger>
            <TabsTrigger value="semester">Semester Management</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="bulk">Bulk Operations</TabsTrigger>
          </TabsList>

          {/* All Students Tab */}
          <TabsContent value="students" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Users className="w-5 h-5" />
                  <span>All Students Overview</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Roll Number</TableHead>
                        <TableHead>Student Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Current Semester</TableHead>
                        <TableHead>CGPA</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {students.map((student) => (
                        <TableRow key={student.id}>
                          <TableCell className="font-medium">{student.rollNumber}</TableCell>
                          <TableCell>{student.name}</TableCell>
                          <TableCell className="text-sm text-slate-600">{student.email}</TableCell>
                          <TableCell>{student.currentSemester}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className="font-mono">
                              {student.cgpa}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button variant="outline" size="sm" onClick={() => setSelectedStudent(student)}>
                                  <FileText className="w-4 h-4 mr-2" />
                                  View Records
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="max-w-6xl max-h-[80vh] overflow-y-auto">
                                <DialogHeader>
                                  <DialogTitle>{student.name} - Complete Academic Record</DialogTitle>
                                </DialogHeader>
                                {selectedStudent && (
                                  <div className="space-y-4">
                                    <div className="grid md:grid-cols-3 gap-4 p-4 bg-slate-50 rounded-lg">
                                      <div>
                                        <p><strong>Roll:</strong> {selectedStudent.rollNumber}</p>
                                        <p><strong>Email:</strong> {selectedStudent.email}</p>
                                      </div>
                                      <div>
                                        <p><strong>Current Semester:</strong> {selectedStudent.currentSemester}</p>
                                        <p><strong>Phone:</strong> {selectedStudent.phone}</p>
                                      </div>
                                      <div>
                                        <p><strong>CGPA:</strong> {selectedStudent.cgpa}</p>
                                        <p><strong>Total Semesters:</strong> {selectedStudent.semesters.length}</p>
                                      </div>
                                    </div>
                                    
                                    <div className="space-y-4">
                                      {selectedStudent.semesters.map(semester => (
                                        <Card key={semester.semester}>
                                          <CardHeader>
                                            <div className="flex justify-between items-center">
                                              <CardTitle className="text-lg">Semester {semester.semester}</CardTitle>
                                              <Badge variant="secondary">SGPA: {semester.sgpa}</Badge>
                                            </div>
                                          </CardHeader>
                                          <CardContent>
                                            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-2">
                                              {semester.marks.map(mark => {
                                                const subject = semester.subjects.find(s => s.id === mark.subjectId);
                                                return (
                                                  <div key={mark.subjectId} className="p-2 border rounded">
                                                    <p className="font-medium text-sm">{subject?.name}</p>
                                                    <div className="flex items-center justify-between">
                                                      <span className="text-sm">Total: {mark.total}</span>
                                                      <Badge className={`${getGradeColor(mark.grade)} text-white text-xs`}>
                                                        {mark.grade}
                                                      </Badge>
                                                    </div>
                                                  </div>
                                                );
                                              })}
                                            </div>
                                          </CardContent>
                                        </Card>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </DialogContent>
                            </Dialog>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Semester Management Tab */}
          <TabsContent value="semester" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center space-x-2">
                    <BookOpen className="w-5 h-5" />
                    <span>Semester-wise Marks Management</span>
                  </CardTitle>
                  <Select value={selectedSemester.toString()} onValueChange={(value) => setSelectedSemester(parseInt(value))}>
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {[1,2,3,4,5,6,7,8].map(sem => (
                        <SelectItem key={sem} value={sem.toString()}>Semester {sem}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
              <CardContent>
                {semesterData && (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Roll No</TableHead>
                          <TableHead>Student Name</TableHead>
                          <TableHead>SGPA</TableHead>
                          {semesterData.subjects.map(subject => (
                            <TableHead key={subject.id} className="text-center min-w-[120px]">
                              {subject.code}
                              <br />
                              <span className="text-xs text-slate-500">I + E | Grade</span>
                            </TableHead>
                          ))}
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {semesterData.summary.map(student => (
                          <TableRow key={student.studentId}>
                            <TableCell className="font-medium">{student.rollNumber}</TableCell>
                            <TableCell>{student.studentName}</TableCell>
                            <TableCell>
                              <Badge variant="outline">{student.sgpa}</Badge>
                            </TableCell>
                            {semesterData.subjects.map(subject => {
                              const marks = student.marks.find(m => m.subjectId === subject.id);
                              const isEditing = editingMarks?.studentId === student.studentId && 
                                               editingMarks?.subjectId === subject.id &&
                                               editingMarks?.semester === selectedSemester;
                              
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
                                          placeholder="I"
                                          value={editingMarks.internal}
                                          onChange={(e) => setEditingMarks(prev => prev ? {
                                            ...prev,
                                            internal: parseInt(e.target.value) || 0
                                          } : null)}
                                        />
                                        <Input
                                          type="number"
                                          min="0"
                                          max="70"
                                          className="w-16 h-8 text-xs"
                                          placeholder="E"
                                          value={editingMarks.external}
                                          onChange={(e) => setEditingMarks(prev => prev ? {
                                            ...prev,
                                            external: parseInt(e.target.value) || 0
                                          } : null)}
                                        />
                                      </div>
                                      <div className="flex space-x-1">
                                        <Button
                                          size="sm"
                                          className="h-6 px-2 text-xs"
                                          onClick={handleUpdateMarks}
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
                                      <div className="text-sm">
                                        {marks ? `${marks.internal} + ${marks.external}` : 'No data'}
                                      </div>
                                      {marks && (
                                        <Badge className={`${getGradeColor(marks.grade)} text-white text-xs`}>
                                          {marks.grade}
                                        </Badge>
                                      )}
                                      <div>
                                        <Button
                                          size="sm"
                                          variant="outline"
                                          className="h-6 px-2 text-xs"
                                          onClick={() => setEditingMarks({
                                            studentId: student.studentId,
                                            subjectId: subject.id,
                                            semester: selectedSemester,
                                            internal: marks?.internal || 0,
                                            external: marks?.external || 0
                                          })}
                                        >
                                          <Edit className="w-3 h-3" />
                                        </Button>
                                      </div>
                                    </div>
                                  )}
                                </TableCell>
                              );
                            })}
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              {/* Grade Distribution */}
              {overview && (
                <Card>
                  <CardHeader>
                    <CardTitle>Grade Distribution (CGPA-based)</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {Object.entries(overview.gradeDistribution).map(([grade, count]) => (
                        <div key={grade} className="flex items-center justify-between">
                          <span className="text-sm">{grade}</span>
                          <div className="flex items-center space-x-2">
                            <div className="w-32 bg-slate-200 rounded-full h-2">
                              <div 
                                className="bg-purple-600 h-2 rounded-full"
                                style={{ width: `${(count / overview.totalStudents) * 100}%` }}
                              />
                            </div>
                            <span className="text-sm font-medium w-8">{count}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Semester Averages */}
              {overview && (
                <Card>
                  <CardHeader>
                    <CardTitle>Semester-wise Average SGPA</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {overview.semesterAverages.map(sem => (
                        <div key={sem.semester} className="flex items-center justify-between">
                          <span className="text-sm">Semester {sem.semester}</span>
                          <div className="flex items-center space-x-2">
                            <div className="w-32 bg-slate-200 rounded-full h-2">
                              <div 
                                className="bg-blue-600 h-2 rounded-full"
                                style={{ width: `${(sem.averageSGPA / 10) * 100}%` }}
                              />
                            </div>
                            <span className="text-sm font-medium w-12">{sem.averageSGPA}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          {/* Bulk Operations Tab */}
          <TabsContent value="bulk" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Database className="w-5 h-5" />
                  <span>Bulk Operations</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <Database className="w-16 h-16 mx-auto text-slate-400 mb-4" />
                  <h3 className="text-lg font-semibold text-slate-700 mb-2">Bulk Operations</h3>
                  <p className="text-slate-600 mb-4">
                    Upload CSV files or perform batch updates for multiple students and semesters.
                  </p>
                  <Button disabled className="bg-slate-400">
                    Coming Soon - CSV Upload & Batch Updates
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
