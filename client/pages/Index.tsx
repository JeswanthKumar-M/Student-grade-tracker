import { useState } from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, Users, Building2, BookOpen, TrendingUp, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function Index() {
  const [selectedRole, setSelectedRole] = useState<string | null>(null);

  const roles = [
    {
      id: 'student',
      title: 'Student Portal',
      description: 'Access your grades, attendance, SGPA, CGPA, and download transcripts',
      icon: GraduationCap,
      color: 'bg-gradient-to-br from-blue-500 to-blue-600',
      features: [
        'View semester-wise grades and SGPA',
        'Track attendance for all subjects',
        'Monitor current semester performance',
        'Download official transcripts',
        'Update profile information'
      ],
      path: '/student/login'
    },
    {
      id: 'class_teacher',
      title: 'Class Teacher',
      description: 'Manage student records, update marks, and generate reports',
      icon: Users,
      color: 'bg-gradient-to-br from-green-500 to-green-600',
      features: [
        'View all student\'s data',
        'Update Mid1 and Mid2 marks',
        'Monitor attendance records',
        'Generate performance analytics',
        'Export student marks'
      ],
      path: '/teacher/login'
    },
    {
      id: 'exam_branch',
      title: 'Exam Branch',
      description: 'Full administrative access to all academic records and calculations',
      icon: Building2,
      color: 'bg-gradient-to-br from-purple-500 to-purple-600',
      features: [
        'Complete marks and grades access',
        'Update total marks for all semesters',
        'Auto-calculate SGPA and CGPA',
        'Real-time database updates',
        'System-wide grade management'
      ],
      path: '/admin/login'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-slate-200 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-br from-blue-600 to-purple-600 p-2 rounded-xl">
                <BookOpen className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-800">EduTrack</h1>
                <p className="text-sm text-slate-600">Student Management System</p>
              </div>
            </div>
            <div className="flex items-center space-x-2 text-sm text-slate-600">
              <Shield className="w-4 h-4" />
              <span>Secure • Reliable • Real-time</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-slate-800 mb-4">
            Welcome to EduTrack
          </h2>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
            Comprehensive student management system with real-time grade tracking, 
            attendance monitoring, and automated SGPA/CGPA calculations.
          </p>
        </div>

        {/* Role Selection */}
        <div className="grid md:grid-cols-3 gap-8 mb-12">
          {roles.map((role) => {
            const Icon = role.icon;
            const isSelected = selectedRole === role.id;
            
            return (
              <Card 
                key={role.id}
                className={`cursor-pointer transition-all duration-300 hover:shadow-xl ${
                  isSelected ? 'ring-2 ring-blue-500 shadow-xl scale-105' : 'hover:scale-105'
                }`}
                onClick={() => setSelectedRole(role.id)}
              >
                <CardHeader className="text-center">
                  <div className={`w-16 h-16 mx-auto rounded-2xl ${role.color} flex items-center justify-center mb-4`}>
                    <Icon className="w-8 h-8 text-white" />
                  </div>
                  <CardTitle className="text-xl">{role.title}</CardTitle>
                  <CardDescription className="text-slate-600">
                    {role.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm text-slate-600">
                    {role.features.map((feature, index) => (
                      <li key={index} className="flex items-start space-x-2">
                        <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Link to={role.path}>
                    <Button 
                      className={`w-full mt-6 ${isSelected ? '' : 'opacity-75'}`}
                      variant={isSelected ? 'default' : 'outline'}
                    >
                      Access {role.title}
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Features Overview */}
        <div className="bg-white rounded-2xl p-8 shadow-lg border border-slate-200">
          <h3 className="text-2xl font-bold text-slate-800 mb-6 text-center">
            System Features
          </h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="bg-green-100 w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-3">
                <TrendingUp className="w-6 h-6 text-green-600" />
              </div>
              <h4 className="font-semibold text-slate-800 mb-2">Smart Analytics</h4>
              <p className="text-sm text-slate-600">Real-time performance tracking and grade analytics</p>
            </div>
            <div className="text-center">
              <div className="bg-blue-100 w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-3">
                <BookOpen className="w-6 h-6 text-blue-600" />
              </div>
              <h4 className="font-semibold text-slate-800 mb-2">Grade Management</h4>
              <p className="text-sm text-slate-600">Automated SGPA/CGPA calculations with credit system</p>
            </div>
            <div className="text-center">
              <div className="bg-purple-100 w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-3">
                <Users className="w-6 h-6 text-purple-600" />
              </div>
              <h4 className="font-semibold text-slate-800 mb-2">Role-Based Access</h4>
              <p className="text-sm text-slate-600">Secure access control for different user types</p>
            </div>
            <div className="text-center">
              <div className="bg-orange-100 w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-3">
                <Shield className="w-6 h-6 text-orange-600" />
              </div>
              <h4 className="font-semibold text-slate-800 mb-2">Data Security</h4>
              <p className="text-sm text-slate-600">Encrypted data with real-time synchronization</p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-slate-800 text-white py-8 mt-16">
        <div className="container mx-auto px-4 text-center">
          <p className="text-slate-400">
            © 2024 EduTrack. Developed for modern educational institutions.
          </p>
        </div>
      </footer>
    </div>
  );
}
