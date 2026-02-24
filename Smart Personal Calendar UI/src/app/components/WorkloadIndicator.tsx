import { WorkloadLevel } from '@/app/types/event';
import { TrendingUp, AlertTriangle } from 'lucide-react';

interface WorkloadIndicatorProps {
  level: WorkloadLevel;
  hours: number;
  eventCount: number;
  breakSuggestion?: string | null;
}

export function WorkloadIndicator({ level, hours, eventCount, breakSuggestion }: WorkloadIndicatorProps) {
  const getLevelConfig = () => {
    switch (level) {
      case 'overload':
        return {
          color: 'bg-red-100 text-red-700 border-red-300',
          icon: <AlertTriangle className="w-5 h-5" />,
          label: 'Quá tải',
          message: 'Bạn có quá nhiều lịch trình trong ngày này!',
        };
      case 'high':
        return {
          color: 'bg-orange-100 text-orange-700 border-orange-300',
          icon: <TrendingUp className="w-5 h-5" />,
          label: 'Cao',
          message: 'Ngày này có khối lượng công việc cao.',
        };
      case 'medium':
        return {
          color: 'bg-yellow-100 text-yellow-700 border-yellow-300',
          icon: <TrendingUp className="w-5 h-5" />,
          label: 'Trung bình',
          message: 'Khối lượng công việc ổn định.',
        };
      default:
        return {
          color: 'bg-green-100 text-green-700 border-green-300',
          icon: <TrendingUp className="w-5 h-5" />,
          label: 'Thấp',
          message: 'Ngày này còn nhiều thời gian rảnh.',
        };
    }
  };
  
  const config = getLevelConfig();
  
  return (
    <div className={`rounded-lg p-4 border ${config.color}`}>
      <div className="flex items-center gap-3 mb-2">
        {config.icon}
        <div>
          <h4 className="font-medium">Khối lượng công việc: {config.label}</h4>
          <p className="text-sm">{config.message}</p>
        </div>
      </div>
      
      <div className="mt-3 pt-3 border-t border-current/20 space-y-1 text-sm">
        <p>📊 Tổng: {hours.toFixed(1)} giờ ({eventCount} lịch trình)</p>
        
        {breakSuggestion && (
          <p className="text-xs mt-2 flex items-start gap-1">
            <span>💡</span>
            <span>{breakSuggestion}</span>
          </p>
        )}
      </div>
    </div>
  );
}
