import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Users, GraduationCap, Eye, EyeOff, Building2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

interface Credential {
  rollNumber: string;
  name: string;
  password: string;
}

export default function TestCredentials() {
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [showPasswords, setShowPasswords] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCredentials = async () => {
      try {
        const response = await fetch('/api/auth/test-credentials');
        const result = await response.json();
        
        if (result.success) {
          setCredentials(result.credentials);
        }
      } catch (error) {
        console.error('Failed to fetch credentials:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCredentials();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-slate-600">Loading test credentials...</p>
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
                  <Users className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-slate-800">Test Credentials</h1>
                  <p className="text-sm text-slate-600">Login credentials for testing</p>
                </div>
              </div>
            </div>
            <Button
              variant="outline"
              onClick={() => setShowPasswords(!showPasswords)}
            >
              {showPasswords ? <EyeOff className="w-4 h-4 mr-2" /> : <Eye className="w-4 h-4 mr-2" />}
              {showPasswords ? 'Hide' : 'Show'} Passwords
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="grid md:grid-cols-3 gap-8">
          {/* Student Credentials */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <GraduationCap className="w-5 h-5" />
                <span>Student Login Credentials</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="text-sm text-slate-600 bg-blue-50 p-3 rounded">
                  <p><strong>Pattern:</strong> Password = [firstname]123 (lowercase)</p>
                  <p><strong>Usage:</strong> Use roll number and password to login</p>
                </div>
                
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Roll Number</TableHead>
                      <TableHead>Student Name</TableHead>
                      <TableHead>Password</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {credentials.slice(0, 10).map((cred) => (
                      <TableRow key={cred.rollNumber}>
                        <TableCell className="font-medium">{cred.rollNumber}</TableCell>
                        <TableCell>{cred.name}</TableCell>
                        <TableCell className="font-mono">
                          {showPasswords ? cred.password : '••••••••'}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                
                {credentials.length > 10 && (
                  <p className="text-sm text-slate-500 text-center">
                    And {credentials.length - 10} more students with the same pattern...
                  </p>
                )}

                <div className="flex justify-center">
                  <Link to="/student/login">
                    <Button className="bg-gradient-to-r from-blue-600 to-purple-600">
                      Go to Student Login
                    </Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Teacher Credentials */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Users className="w-5 h-5" />
                <span>Teacher Login Credentials</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="text-sm text-slate-600 bg-green-50 p-3 rounded">
                  <p><strong>Access:</strong> These are predefined teacher accounts</p>
                  <p><strong>Usage:</strong> Use username and password to login</p>
                </div>

                <div className="space-y-3">
                  <div className="p-3 border rounded-lg">
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="font-semibold">Prof. Sarah Johnson</p>
                        <p className="text-sm text-slate-600">Username: teacher</p>
                      </div>
                      <code className="bg-slate-100 px-2 py-1 rounded">
                        {showPasswords ? 'teacher123' : '••••••••••'}
                      </code>
                    </div>
                  </div>

                  <div className="p-3 border rounded-lg">
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="font-semibold">Dr. Michael Smith</p>
                        <p className="text-sm text-slate-600">Username: classhead</p>
                      </div>
                      <code className="bg-slate-100 px-2 py-1 rounded">
                        {showPasswords ? 'class123' : '••••••••'}
                      </code>
                    </div>
                  </div>
                </div>

                <div className="flex justify-center">
                  <Link to="/teacher/login">
                    <Button className="bg-gradient-to-r from-green-600 to-green-700">
                      Go to Teacher Login
                    </Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Admin Credentials */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Building2 className="w-5 h-5" />
                <span>Admin Login Credentials</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="text-sm text-slate-600 bg-purple-50 p-3 rounded">
                  <p><strong>Access:</strong> Complete administrative control</p>
                  <p><strong>Usage:</strong> Full system access for exam branch</p>
                </div>

                <div className="space-y-3">
                  <div className="p-3 border rounded-lg">
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="font-semibold">Exam Branch Administrator</p>
                        <p className="text-sm text-slate-600">Username: admin</p>
                      </div>
                      <code className="bg-slate-100 px-2 py-1 rounded">
                        {showPasswords ? 'admin123' : '••••••••'}
                      </code>
                    </div>
                  </div>
                </div>

                <div className="flex justify-center">
                  <Link to="/admin/login">
                    <Button className="bg-gradient-to-r from-purple-600 to-purple-700">
                      Go to Admin Login
                    </Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
