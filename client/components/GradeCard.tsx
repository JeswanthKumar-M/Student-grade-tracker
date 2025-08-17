import { Grade, GRADE_SYSTEM } from '@shared/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface GradeCardProps {
  grade: Grade;
  marks: number;
  subjectName: string;
  credits: number;
  className?: string;
}

export function GradeCard({ grade, marks, subjectName, credits, className }: GradeCardProps) {
  const gradeInfo = GRADE_SYSTEM[grade];
  
  const getGradeColor = (grade: Grade) => {
    switch (grade) {
      case 'O': return 'bg-grade-o text-white';
      case 'A+': return 'bg-grade-a-plus text-white';
      case 'A': return 'bg-grade-a text-white';
      case 'B+': return 'bg-grade-b-plus text-white';
      case 'B': return 'bg-grade-b text-white';
      case 'C': return 'bg-grade-c text-white';
      case 'F': return 'bg-grade-f text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  return (
    <Card className={`transition-all hover:shadow-md ${className}`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium text-slate-700 truncate">
            {subjectName}
          </CardTitle>
          <Badge className={`${getGradeColor(grade)} text-xs font-bold`}>
            {grade}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-2xl font-bold text-slate-800">{marks}</p>
            <p className="text-xs text-slate-500">out of 100</p>
          </div>
          <div className="text-right">
            <p className="text-sm font-semibold text-slate-700">{gradeInfo.value} GP</p>
            <p className="text-xs text-slate-500">{credits} credits</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
