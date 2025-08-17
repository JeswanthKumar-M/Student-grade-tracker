import { AttendanceRecord } from '@shared/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';

interface AttendanceCardProps {
  attendance: AttendanceRecord;
  subjectName: string;
  className?: string;
}

export function AttendanceCard({ attendance, subjectName, className }: AttendanceCardProps) {
  const getAttendanceStatus = (percentage: number) => {
    if (percentage >= 90) return { color: 'bg-green-500', text: 'Excellent', variant: 'default' as const };
    if (percentage >= 80) return { color: 'bg-blue-500', text: 'Good', variant: 'secondary' as const };
    if (percentage >= 75) return { color: 'bg-yellow-500', text: 'Warning', variant: 'outline' as const };
    return { color: 'bg-red-500', text: 'Critical', variant: 'destructive' as const };
  };

  const status = getAttendanceStatus(attendance.percentage);

  return (
    <Card className={`transition-all hover:shadow-md ${className}`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium text-slate-700 truncate">
            {subjectName}
          </CardTitle>
          <Badge variant={status.variant} className="text-xs">
            {status.text}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-2xl font-bold text-slate-800">
              {attendance.percentage.toFixed(1)}%
            </span>
            <span className="text-sm text-slate-600">
              {attendance.present}/{attendance.total}
            </span>
          </div>
          <Progress 
            value={attendance.percentage} 
            className="h-2"
          />
          <p className="text-xs text-slate-500">
            {attendance.present} classes attended out of {attendance.total}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
