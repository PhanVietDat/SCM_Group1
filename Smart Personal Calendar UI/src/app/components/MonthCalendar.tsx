import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isToday, isSameDay, startOfWeek, endOfWeek } from 'date-fns';
import { vi } from 'date-fns/locale';
import { Event, WorkloadLevel } from '@/app/types/event';
import { calculateDayHours, getWorkloadLevel } from '@/app/utils/eventUtils';

interface MonthCalendarProps {
  currentDate: Date;
  selectedDate: Date;
  events: Event[];
  onSelectDate: (date: Date) => void;
}

const WEEKDAYS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

export function MonthCalendar({ currentDate, selectedDate, events, onSelectDate }: MonthCalendarProps) {
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  
  // Get calendar start and end dates (including days from previous/next month)
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 0 }); // 0 = Sunday
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });
  
  // Get all days to display
  const allDays = eachDayOfInterval({ start: calendarStart, end: calendarEnd });
  
  const getWorkloadColor = (level: WorkloadLevel): string => {
    switch (level) {
      case 'overload':
        return 'bg-red-100 border-red-300';
      case 'high':
        return 'bg-orange-100 border-orange-300';
      case 'medium':
        return 'bg-yellow-100 border-yellow-300';
      case 'low':
        return 'bg-green-100 border-green-300';
      default:
        return '';
    }
  };
  
  const getDayInfo = (date: Date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    const dayEvents = events.filter((e) => e.date === dateStr);
    const hours = calculateDayHours(events, dateStr);
    const level = getWorkloadLevel(hours, dayEvents.length);
    const hasEvents = dayEvents.length > 0;
    const hasImportant = dayEvents.some((e) => e.isImportant);
    
    return { hasEvents, hasImportant, level, count: dayEvents.length };
  };
  
  return (
    <div className="bg-white rounded-lg shadow-sm p-4">
      {/* Header */}
      <div className="text-center mb-4">
        <h2 className="font-semibold text-lg">
          {format(currentDate, 'MMMM yyyy', { locale: vi })}
        </h2>
      </div>
      
      {/* Weekday headers */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {WEEKDAYS.map((day) => (
          <div key={day} className="text-center text-xs font-medium text-gray-500 py-2">
            {day}
          </div>
        ))}
      </div>
      
      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-1">
        {allDays.map((day, index) => {
          const isCurrentMonth = isSameMonth(day, currentDate);
          const isSelected = isSameDay(day, selectedDate);
          const isTodayDate = isToday(day);
          const { hasEvents, hasImportant, level, count } = getDayInfo(day);
          
          return (
            <button
              key={index}
              onClick={() => onSelectDate(day)}
              className={`
                aspect-square rounded-lg p-1 text-sm relative transition-all
                ${isCurrentMonth ? 'text-gray-900' : 'text-gray-400'}
                ${isSelected ? 'ring-2 ring-indigo-500 bg-indigo-50' : ''}
                ${isTodayDate && !isSelected ? 'bg-indigo-100 font-semibold' : ''}
                ${hasEvents && !isSelected ? getWorkloadColor(level) : ''}
                ${!isSelected && !hasEvents ? 'hover:bg-gray-50' : ''}
                border border-transparent
              `}
            >
              <div className="flex flex-col items-center justify-center h-full">
                <span>{format(day, 'd')}</span>
                {hasEvents && (
                  <div className="flex gap-0.5 mt-0.5">
                    {count > 0 && (
                      <div className={`w-1 h-1 rounded-full ${hasImportant ? 'bg-red-500' : 'bg-indigo-500'}`} />
                    )}
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>
      
      {/* Legend */}
      <div className="mt-4 pt-4 border-t space-y-2">
        <div className="flex items-center gap-2 text-xs text-gray-600">
          <div className="w-3 h-3 rounded bg-green-100 border border-green-300"></div>
          <span>Thấp</span>
          <div className="w-3 h-3 rounded bg-yellow-100 border border-yellow-300"></div>
          <span>Trung bình</span>
          <div className="w-3 h-3 rounded bg-orange-100 border border-orange-300"></div>
          <span>Cao</span>
          <div className="w-3 h-3 rounded bg-red-100 border border-red-300"></div>
          <span>Quá tải</span>
        </div>
      </div>
    </div>
  );
}