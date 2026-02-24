import { AlertTriangle, Calendar, TrendingDown, ArrowRight, CheckCircle2 } from 'lucide-react';
import { format, addDays, parse } from 'date-fns';
import { vi } from 'date-fns/locale';

interface AlternativeDate {
  date: string;
  displayDate: string;
  eventCount: number;
  totalHours: number;
  level: 'low' | 'medium' | 'high';
}

interface OverloadWarningProps {
  currentDate: string;
  currentEventCount: number;
  currentTotalHours: number;
  newEventDuration: number;
  alternativeDates: AlternativeDate[];
  onSelectDate?: (date: string) => void;
}

export function OverloadWarning({
  currentDate,
  currentEventCount,
  currentTotalHours,
  newEventDuration,
  alternativeDates,
  onSelectDate,
}: OverloadWarningProps) {
  const projectedTotalHours = currentTotalHours + newEventDuration;
  const projectedEventCount = currentEventCount + 1;
  
  const isOverloadByHours = projectedTotalHours >= 10;
  const isOverloadByCount = projectedEventCount >= 8;
  
  const formatDate = (dateStr: string) => {
    const date = parse(dateStr, 'yyyy-MM-dd', new Date());
    return format(date, 'EEEE, dd/MM/yyyy', { locale: vi });
  };
  
  const getLevelColor = (level: string) => {
    switch (level) {
      case 'low':
        return 'bg-green-100 text-green-800 border-green-300';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'high':
        return 'bg-orange-100 text-orange-800 border-orange-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };
  
  const getLevelText = (level: string) => {
    switch (level) {
      case 'low':
        return 'Rảnh';
      case 'medium':
        return 'Vừa phải';
      case 'high':
        return 'Bận';
      default:
        return 'Khác';
    }
  };
  
  return (
    <div className="bg-red-50 border-2 border-red-300 rounded-lg p-4">
      <div className="flex items-start gap-3">
        <AlertTriangle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
        <div className="flex-1 space-y-3">
          <div>
            <p className="text-base font-bold text-red-900 mb-1">
              ⚠️ Cảnh báo: Ngày này sắp quá tải!
            </p>
            <p className="text-sm text-red-800">
              {formatDate(currentDate)}
            </p>
          </div>
          
          {/* Main recommendation - moved to top */}
          <div className="bg-gradient-to-r from-amber-100 to-orange-100 border-2 border-orange-400 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center">
                <span className="text-white text-xl">💡</span>
              </div>
              <div className="flex-1">
                <p className="text-base font-bold text-orange-900 mb-2">
                  🚨 Khuyến nghị: Nên dời lịch sang ngày khác!
                </p>
                <p className="text-sm text-orange-800 leading-relaxed">
                  Để đảm bảo sức khỏe và hiệu suất làm việc tốt nhất, bạn nên cân nhắc chuyển lịch này sang một ngày khác có thời gian rảnh hơn. Làm việc quá tải có thể gây căng thẳng và giảm chất lượng công việc.
                </p>
              </div>
            </div>
          </div>
          
          {/* Current status */}
          <div className="bg-white/70 rounded-lg p-3 space-y-2">
            <p className="text-xs font-semibold text-gray-700 mb-2">📊 Phân tích lịch trình:</p>
            
            <div className="space-y-1 text-sm">
              <div className="flex justify-between items-center">
                <span className="text-gray-700">Hiện tại:</span>
                <span className="font-semibold text-gray-900">
                  {currentEventCount} lịch, {currentTotalHours.toFixed(1)}h
                </span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-gray-700">Sau khi thêm:</span>
                <span className={`font-semibold ${
                  isOverloadByHours || isOverloadByCount ? 'text-red-600' : 'text-orange-600'
                }`}>
                  {projectedEventCount} lịch, {projectedTotalHours.toFixed(1)}h
                </span>
              </div>
              
              <div className="flex justify-between items-center pt-1 border-t border-gray-200">
                <span className="text-gray-700">Ngưỡng cho phép:</span>
                <span className="text-xs text-gray-600">
                  Tối đa 7 lịch hoặc 9.5h
                </span>
              </div>
            </div>
          </div>
          
          {/* Warnings */}
          <div className="space-y-1">
            {isOverloadByHours && (
              <div className="flex items-start gap-2 text-sm text-red-800">
                <span className="flex-shrink-0">🔴</span>
                <p>
                  Tổng thời gian <strong>{projectedTotalHours.toFixed(1)}h</strong> vượt quá khuyến nghị 
                  (10h). Làm việc quá nhiều có thể ảnh hưởng đến sức khỏe và hiệu suất.
                </p>
              </div>
            )}
            
            {isOverloadByCount && (
              <div className="flex items-start gap-2 text-sm text-red-800">
                <span className="flex-shrink-0">🔴</span>
                <p>
                  Số lượng lịch (<strong>{projectedEventCount} lịch</strong>) vượt quá khuyến nghị 
                  (8 lịch). Quá nhiều lịch trình có thể gây căng thẳng.
                </p>
              </div>
            )}
          </div>
          
          {/* Recommendations */}
          {alternativeDates.length > 0 && (
            <div className="pt-2 border-t-2 border-red-300">
              <div className="flex items-center gap-2 mb-3 bg-green-50 border border-green-300 rounded-lg p-3">
                <CheckCircle2 className="w-5 h-5 text-green-700 flex-shrink-0" />
                <div className="flex-1">
                  <p className="text-sm font-bold text-green-900">
                    ✅ Chọn ngày thay thế bên dưới
                  </p>
                  <p className="text-xs text-green-800 mt-0.5">
                    Nhấn vào ngày bạn muốn để tự động chuyển lịch
                  </p>
                </div>
              </div>
              
              <div className="space-y-2">
                {alternativeDates.map((alt, index) => (
                  <div
                    key={alt.date}
                    className={`border-2 rounded-lg p-3 transition-all ${getLevelColor(alt.level)} ${
                      onSelectDate ? 'cursor-pointer hover:shadow-lg hover:scale-[1.02] active:scale-[0.98]' : ''
                    }`}
                    onClick={() => onSelectDate?.(alt.date)}
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2 flex-1">
                        <Calendar className="w-4 h-4" />
                        <span className="text-sm font-semibold">
                          {alt.displayDate}
                        </span>
                      </div>
                      <span className="text-xs font-medium px-2 py-1 rounded-full bg-white/60">
                        {getLevelText(alt.level)}
                      </span>
                    </div>
                    
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-700">
                        {alt.eventCount} lịch • {alt.totalHours.toFixed(1)}h
                      </span>
                      {onSelectDate && (
                        <div className="flex items-center gap-1 text-blue-700 font-medium">
                          <span>Chọn ngày này</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </div>
                      )}
                    </div>
                    
                    {index === 0 && alt.level === 'low' && (
                      <div className="mt-2 pt-2 border-t border-current/20">
                        <p className="text-xs font-medium text-gray-700">
                          ⭐ Khuyên dùng: Ngày này rất phù hợp! Bạn sẽ có nhiều thời gian nghỉ ngơi và làm việc hiệu quả hơn.
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {/* Final advice */}
          <div className="pt-2 border-t border-red-200 bg-red-100 -mx-4 -mb-3 px-4 py-3 rounded-b-lg">
            <div className="flex items-start gap-2">
              <span className="flex-shrink-0">💪</span>
              <p className="text-xs text-red-900 font-medium">
                <strong>Lời khuyên quan trọng:</strong> Cân bằng lịch trình không chỉ giúp bạn làm việc hiệu quả mà còn bảo vệ sức khỏe tinh thần và thể chất. Hãy dành thời gian nghỉ ngơi hợp lý!
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}