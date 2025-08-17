import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface MarkCardProps {
  subjectName: string;
  mid1?: number;
  mid2?: number;
  credits: number;
  className?: string;
}

export function MarkCard({ subjectName, mid1, mid2, credits, className }: MarkCardProps) {
  return (
    <Card className={`transition-all hover:shadow-md ${className}`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium text-slate-700 truncate">
            {subjectName}
          </CardTitle>
          <Badge variant="outline" className="text-xs">
            {credits} credits
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-3">
          {/* Mid1 Marks */}
          <div className="flex items-center justify-between p-2 bg-blue-50 rounded">
            <span className="text-sm font-medium text-blue-700">Mid1</span>
            <span className="text-lg font-bold text-blue-800">
              {mid1 !== undefined ? `${mid1}/30` : 'Pending'}
            </span>
          </div>
          
          {/* Mid2 Marks */}
          <div className="flex items-center justify-between p-2 bg-green-50 rounded">
            <span className="text-sm font-medium text-green-700">Mid2</span>
            <span className="text-lg font-bold text-green-800">
              {mid2 !== undefined ? `${mid2}/30` : 'Pending'}
            </span>
          </div>
          
          {/* Internal Average */}
          {(mid1 !== undefined || mid2 !== undefined) && (
            <div className="flex items-center justify-between p-2 bg-purple-50 rounded">
              <span className="text-sm font-medium text-purple-700">Internal Avg</span>
              <span className="text-lg font-bold text-purple-800">
                {mid1 !== undefined && mid2 !== undefined 
                  ? `${Math.round((mid1 + mid2) / 2)}/30`
                  : mid1 !== undefined 
                    ? `${mid1}/30`
                    : `${mid2}/30`
                }
              </span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
