import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Download, User, GraduationCap, TrendingUp, Calendar, BookOpen, Award, RefreshCw, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { GradeCard } from '@/components/GradeCard';
import { AttendanceCard } from '@/components/AttendanceCard';
import { MarkCard } from '@/components/MarkCard';
import { Student, Subject } from '@shared/types';
import { toast } from '@/hooks/use-toast';
import { generateTranscriptPDF } from '@/utils/transcriptPDF';

export default function StudentDashboard() {
  const [student, setStudent] = useState<Student | null>(null);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  const fetchStudentData = async (silent = false) => {
    try {
      if (!silent) setLoading(true);

      // Get authenticated student ID
      const studentAuth = localStorage.getItem('studentAuth');
      if (!studentAuth) {
        console.error('No student authentication found');
        return;
      }

      const authData = JSON.parse(studentAuth);

      // Fetch specific student data and subjects
      const [studentRes, subjectsRes] = await Promise.all([
        fetch(`/api/students/${authData.studentId}`),
        fetch('/api/subjects/8')
      ]);

      const studentData = await studentRes.json();
      const subjectsData = await subjectsRes.json();

      if (studentData.success) {
        setStudent(studentData.data);
        setLastUpdated(new Date());
      }
      if (subjectsData.success) {
        setSubjects(subjectsData.data);
      }
    } catch (error) {
      console.error('Failed to fetch student data:', error);
      // Fallback: Load mock data if API fails (only on initial load)
      if (!silent) {
        import('@shared/mockData').then(({ SAMPLE_STUDENT, SUBJECTS_8TH_SEM }) => {
          setStudent(SAMPLE_STUDENT);
          setSubjects(SUBJECTS_8TH_SEM);
          setLastUpdated(new Date());
        }).catch(() => {
          console.error('Failed to load fallback data');
        });
      }
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    // Initial data load
    fetchStudentData();

    // Set up polling for real-time updates every 30 seconds
    const interval = setInterval(() => {
      fetchStudentData(true); // Silent refresh
    }, 30000);

    // Set up event listener for focus events (when user switches back to tab)
    const handleFocus = () => {
      fetchStudentData(true);
    };

    // Set up event listener for real-time mark updates
    const handleMarksUpdate = (event: any) => {
      // Refresh data when marks are updated by teacher
      fetchStudentData(true);
      toast({
        title: "Data Updated",
        description: "Your marks have been updated by the teacher",
      });
    };

    window.addEventListener('focus', handleFocus);
    window.addEventListener('marksUpdated', handleMarksUpdate);

    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('marksUpdated', handleMarksUpdate);
    };
  }, []);

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const handleDownloadTranscript = () => {
    if (!student) {
      toast({
        title: "Error",
        description: "Student data not available for download",
        variant: "destructive",
      });
      return;
    }

    try {
      generateTranscriptPDF(student);
      toast({
        title: "Success",
        description: "Transcript downloaded successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate transcript",
        variant: "destructive",
      });
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('studentAuth');
    toast({
      title: "Logged Out",
      description: "You have been logged out successfully",
    });
    window.location.href = '/';
  };

  const getCurrentSemesterSGPA = () => {
    if (!student) return '0.00';

    const currentSem = student.semesters.find(sem => sem.semester === 8);
    if (!currentSem) return '0.00';

    // For 8th semester, only show partial SGPA if available
    return currentSem.sgpa > 0 ? currentSem.sgpa.toFixed(2) : 'In Progress';
  };

  const getCurrentSemesterMarks = () => {
    if (!student) return [];
    const currentSem = student.semesters.find(sem => sem.semester === 8);
    return currentSem?.marks || [];
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-slate-600">Loading student data...</p>
        </div>
      </div>
    );
  }

  if (!student) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-600">No student data available</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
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
                <div className="bg-gradient-to-br from-blue-600 to-purple-600 p-2 rounded-xl">
                  <GraduationCap className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-slate-800">Student Portal</h1>
                  <p className="text-sm text-slate-600">Academic Dashboard</p>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-xs text-slate-500">Last updated</p>
                <p className="text-sm font-medium text-slate-700">
                  {lastUpdated.toLocaleTimeString()}
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => fetchStudentData(false)}
                disabled={loading}
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
              <Button
                className="bg-gradient-to-r from-blue-600 to-purple-600"
                onClick={handleDownloadTranscript}
                disabled={!student}
              >
                <Download className="w-4 h-4 mr-2" />
                Download Transcript
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Student Profile Card */}
        <Card className="mb-8 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
          <CardContent className="p-6">
            <div className="flex items-center space-x-6">
              <Avatar className="w-20 h-20 border-4 border-white/20">
                <AvatarImage src={student.profilePicture} />
                <AvatarFallback className="bg-white/20 text-white text-xl">
                  {getInitials(student.name)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <h2 className="text-2xl font-bold mb-1">{student.name}</h2>
                <p className="text-blue-100 mb-2">Roll Number: {student.rollNumber}</p>
                <p className="text-blue-100">{student.email}</p>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold mb-1">{student.cgpa}</div>
                <p className="text-blue-100">CGPA</p>
                <Badge variant="secondary" className="mt-2">
                  Semester {student.currentSemester}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Stats */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="p-4 text-center">
              <Award className="w-8 h-8 mx-auto mb-2 text-blue-600" />
              <div className="text-2xl font-bold text-slate-800">{student.cgpa}</div>
              <p className="text-sm text-slate-600">Overall CGPA</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <TrendingUp className="w-8 h-8 mx-auto mb-2 text-green-600" />
              <div className="text-2xl font-bold text-slate-800">{getCurrentSemesterSGPA()}</div>
              <p className="text-sm text-slate-600">Current SGPA</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <Calendar className="w-8 h-8 mx-auto mb-2 text-purple-600" />
              <div className="text-2xl font-bold text-slate-800">{student.currentSemester}</div>
              <p className="text-sm text-slate-600">Semesters</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <BookOpen className="w-8 h-8 mx-auto mb-2 text-orange-600" />
              <div className="text-2xl font-bold text-slate-800">{subjects.length}</div>
              <p className="text-sm text-slate-600">Current Subjects</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="current" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="current">Current Semester</TabsTrigger>
            <TabsTrigger value="attendance">Attendance</TabsTrigger>
            <TabsTrigger value="history">Academic History</TabsTrigger>
          </TabsList>

          {/* Current Semester Tab */}
          <TabsContent value="current" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <BookOpen className="w-5 h-5" />
                  <span>8th Semester - Exam Marks</span>
                  <Badge variant="outline">In Progress</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {getCurrentSemesterMarks().map((mark) => {
                    const subject = subjects.find(s => s.id === mark.subjectId);
                    if (!subject) return null;

                    return (
                      <MarkCard
                        key={mark.subjectId}
                        subjectName={subject.name}
                        mid1={mark.mid1}
                        mid2={mark.mid2}
                        credits={subject.credits}
                      />
                    );
                  })}
                </div>
                <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                  <p className="text-sm text-blue-800">
                    <strong>Note:</strong> Mid1 and Mid2 marks are shown separately for the ongoing semester.
                    External exams are yet to be conducted. Final grades will be assigned after all components are completed.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Attendance Tab */}
          <TabsContent value="attendance" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Calendar className="w-5 h-5" />
                  <span>Current Semester Attendance</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {student.currentAttendance.map((attendance) => {
                    const subject = subjects.find(s => s.id === attendance.subjectId);
                    if (!subject) return null;

                    return (
                      <AttendanceCard
                        key={attendance.subjectId}
                        attendance={attendance}
                        subjectName={subject.name}
                      />
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Academic History Tab */}
          <TabsContent value="history" className="space-y-6">
            <div className="space-y-6">
              {student.semesters.map((semester) => (
                <Card key={semester.semester}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>Semester {semester.semester}</CardTitle>
                      <div className="flex items-center space-x-4">
                        <Badge variant="secondary">SGPA: {semester.sgpa}</Badge>
                        <Badge variant="outline">{semester.totalCredits} Credits</Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {semester.marks.map((mark) => {
                        const subject = semester.subjects.find(s => s.id === mark.subjectId);
                        if (!subject) return null;
                        
                        return (
                          <GradeCard
                            key={mark.subjectId}
                            grade={mark.grade}
                            marks={mark.total}
                            subjectName={subject.name}
                            credits={subject.credits}
                          />
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
