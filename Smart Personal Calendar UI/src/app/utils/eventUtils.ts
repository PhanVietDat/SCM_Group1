import { Event, WorkloadLevel } from '@/app/types/event';
import { format, parse, isAfter, isBefore, addDays } from 'date-fns';
import type { TimeSuggestion } from '@/app/types/event';
import { vi } from 'date-fns/locale';

// Kiểm tra xung đột giữa 2 events
export function checkConflict(event1: Event, event2: Event): boolean {
  if (event1.date !== event2.date) return false;
  
  const start1 = parse(event1.startTime, 'HH:mm', new Date());
  const end1 = parse(event1.endTime, 'HH:mm', new Date());
  const start2 = parse(event2.startTime, 'HH:mm', new Date());
  const end2 = parse(event2.endTime, 'HH:mm', new Date());
  
  return (
    (isAfter(start1, start2) && isBefore(start1, end2)) ||
    (isAfter(start2, start1) && isBefore(start2, end1)) ||
    (start1.getTime() === start2.getTime())
  );
}

// Tìm các events xung đột
export function findConflicts(events: Event[], currentEvent: Event, excludeId?: string): Event[] {
  return events.filter(
    (event) =>
      event.id !== excludeId &&
      event.id !== currentEvent.id &&
      checkConflict(event, currentEvent)
  );
}

// Tính tổng số giờ trong một ngày
export function calculateDayHours(events: Event[], date: string): number {
  const dayEvents = events.filter((e) => e.date === date);
  let totalMinutes = 0;
  
  dayEvents.forEach((event) => {
    const start = parse(event.startTime, 'HH:mm', new Date());
    const end = parse(event.endTime, 'HH:mm', new Date());
    const minutes = (end.getTime() - start.getTime()) / 1000 / 60;
    totalMinutes += minutes;
  });
  
  return totalMinutes / 60;
}

// Xác định mức độ công việc
export function getWorkloadLevel(hours: number, eventCount: number): WorkloadLevel {
  if (hours >= 10 || eventCount >= 8) return 'overload';
  if (hours >= 6 || eventCount >= 5) return 'high';
  if (hours >= 3 || eventCount >= 3) return 'medium';
  return 'low';
}

// Đề xuất thời gian trống trong ngày
export function suggestFreeTime(events: Event[], date: string): string {
  const dayEvents = events
    .filter((e) => e.date === date)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));
  
  // Nếu không có event nào, đề xuất 9:00
  if (dayEvents.length === 0) return '09:00';
  
  // Tìm khoảng trống giữa các events
  for (let i = 0; i < dayEvents.length - 1; i++) {
    const end = parse(dayEvents[i].endTime, 'HH:mm', new Date());
    const nextStart = parse(dayEvents[i + 1].startTime, 'HH:mm', new Date());
    const gap = (nextStart.getTime() - end.getTime()) / 1000 / 60;
    
    // Nếu có khoảng trống >= 1 giờ
    if (gap >= 60) {
      return format(end, 'HH:mm');
    }
  }
  
  // Đề xuất sau event cuối cùng
  const lastEvent = dayEvents[dayEvents.length - 1];
  const lastEnd = parse(lastEvent.endTime, 'HH:mm', new Date());
  return format(lastEnd, 'HH:mm');
}

// Tự động xác định event có quan trọng không
export function autoDetectImportant(title: string, category: string, duration: number): boolean {
  const importantKeywords = [
    'họp', 'meeting', 'phỏng vấn', 'interview', 'thi', 'exam', 
    'deadline', 'quan trọng', 'khẩn', 'urgent', 'hạn',
    'thuyết trình', 'presentation', 'báo cáo', 'report'
  ];
  
  const titleLower = title.toLowerCase();
  const hasKeyword = importantKeywords.some((keyword) => titleLower.includes(keyword));
  
  // Event dài hơn 2 giờ thường quan trọng
  const isLongDuration = duration >= 2;
  
  // Một số category quan trọng
  const importantCategories = ['Công việc', 'Học tập', 'Họp'];
  const isImportantCategory = importantCategories.includes(category);
  
  return hasKeyword || (isLongDuration && isImportantCategory);
}

// Tính duration (giờ)
export function calculateDuration(startTime: string, endTime: string): number {
  const start = parse(startTime, 'HH:mm', new Date());
  const end = parse(endTime, 'HH:mm', new Date());
  return (end.getTime() - start.getTime()) / 1000 / 60 / 60;
}

// Đề xuất hoạt động nghỉ ngơi dựa trên khoảng thời gian
function suggestActivity(minutes: number): string {
  if (minutes < 5) {
    return '';
  } else if (minutes <= 15) {
    return '💧 Uống nước, vươn vai, đứng dậy đi lại một chút';
  } else if (minutes <= 30) {
    return '☕ Ăn nhẹ, uống cà phê/trà, đi dạo ngắn, kiểm tra email cá nhân';
  } else if (minutes <= 45) {
    return '🥗 Ăn nhẹ, đi dạo quanh khu vực, nghe nhạc thư giãn, gọi điện cho người thân';
  } else if (minutes <= 60) {
    return '🍱 Ăn trưa, tập thể dục nhẹ (yoga, căng cơ), ngủ trưa 15-20 phút, đọc sách';
  } else if (minutes <= 90) {
    return '🏃 Ăn trưa đầy đủ, tập thể dục (chạy bộ, gym), nghỉ ngơi, làm việc cá nhân';
  } else if (minutes <= 120) {
    return '🎯 Ăn cơm, tập thể dục, hobby (đọc sách, xem phim), gặp bạn bè, shopping nhẹ';
  } else {
    return '🎨 Thời gian tự do: thể thao, gặp gỡ bạn bè, hoạt động giải trí, học thêm kỹ năng mới';
  }
}

// Đề xuất thời gian nghỉ
export function suggestBreakTime(events: Event[], date: string): string | null {
  const dayEvents = events
    .filter((e) => e.date === date)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));
  
  if (dayEvents.length < 2) return null;
  
  // Tìm khoảng trống và gợi ý hoạt động
  const suggestions: string[] = [];
  
  for (let i = 0; i < dayEvents.length - 1; i++) {
    const end = parse(dayEvents[i].endTime, 'HH:mm', new Date());
    const nextStart = parse(dayEvents[i + 1].startTime, 'HH:mm', new Date());
    const gap = (nextStart.getTime() - end.getTime()) / 1000 / 60; // minutes
    
    // Nếu các sự kiện chồng chéo
    if (gap < 0) {
      return `⚠️ Lịch trình bị xung đột! "${dayEvents[i].title}" và "${dayEvents[i + 1].title}" trùng giờ`;
    }
    
    // Nếu khoảng cách nhỏ (< 5 phút), cảnh báo không đủ thời gian
    if (gap < 5 && gap >= 0) {
      return `⚠️ Thời gian giữa "${dayEvents[i].title}" và "${dayEvents[i + 1].title}" quá ngắn (${Math.round(gap)} phút). Nên có ít nhất 5-10 phút nghỉ`;
    }
    
    // Nếu có khoảng thời gian rảnh, gợi ý hoạt động
    if (gap >= 5 && gap <= 180) { // 5 phút đến 3 giờ
      const activity = suggestActivity(gap);
      if (activity) {
        const endTime = format(end, 'HH:mm');
        const startTime = format(nextStart, 'HH:mm');
        const gapHours = Math.floor(gap / 60);
        const gapMins = Math.round(gap % 60);
        const timeStr = gapHours > 0 
          ? `${gapHours} giờ ${gapMins > 0 ? gapMins + ' phút' : ''}`.trim()
          : `${gapMins} phút`;
        
        suggestions.push(
          `🕐 Bạn có ${timeStr} rảnh (${endTime} - ${startTime})\n${activity}`
        );
      }
    }
  }
  
  // Trả về gợi ý đầu tiên (quan trọng nhất)
  if (suggestions.length > 0) {
    return suggestions[0];
  }
  
  // Kiểm tra nếu có quá nhiều sự kiện liên tiếp (> 3 giờ không nghỉ)
  let continuousTime = 0;
  let continuousStart = 0;
  
  for (let i = 0; i < dayEvents.length; i++) {
    const duration = calculateDuration(dayEvents[i].startTime, dayEvents[i].endTime);
    continuousTime += duration;
    
    // Kiểm tra gap với event tiếp theo
    if (i < dayEvents.length - 1) {
      const end = parse(dayEvents[i].endTime, 'HH:mm', new Date());
      const nextStart = parse(dayEvents[i + 1].startTime, 'HH:mm', new Date());
      const gap = (nextStart.getTime() - end.getTime()) / 1000 / 60 / 60; // hours
      
      if (gap >= 0.25) { // Reset if there's a 15+ minute break
        if (continuousTime >= 3) {
          return `💡 Bạn có ${Math.round(continuousTime * 10) / 10} giờ làm việc liên tục từ "${dayEvents[continuousStart].title}" đến "${dayEvents[i].title}". Rất cần nghỉ ngơi! 🧘‍♂️ Đề xuất: đi dạo, thư giãn, ăn nhẹ hoặc ngủ trưa 15-20 phút`;
        }
        continuousTime = 0;
        continuousStart = i + 1;
      }
    }
  }
  
  if (continuousTime >= 3) {
    return `💡 Bạn có ${Math.round(continuousTime * 10) / 10} giờ làm việc liên tục. Rất cần nghỉ ngơi! 🧘‍♂️ Đề xuất: đi dạo, thư giãn, ăn nhẹ hoặc ngủ trưa 15-20 phút`;
  }
  
  return null;
}

// Đề xuất các khung giờ tối ưu để tạo lịch mới
export function suggestOptimalTimes(
  events: Event[], 
  date: string, 
  durationHours: number = 1
): TimeSuggestion[] {
  const dayEvents = events
    .filter((e) => e.date === date)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));
  
  const suggestions: TimeSuggestion[] = [];
  const durationMinutes = durationHours * 60;
  
  // Tính toán workload hiện tại
  const totalHours = calculateDayHours(events, date);
  const workloadLevel = getWorkloadLevel(totalHours, dayEvents.length);
  
  // Hàm tính điểm cho một khung giờ
  const calculateScore = (
    startHour: number, 
    startMinute: number,
    hasBreakBefore: boolean,
    hasBreakAfter: boolean,
    consecutiveHours: number
  ): { score: number; priority: TimeSuggestion['priority']; warnings: string[] } => {
    let score = 50; // Điểm cơ bản
    const warnings: string[] = [];
    
    // 1. Thời gian trong ngày (ưu tiên 8h-18h)
    const timeOfDay = startHour + startMinute / 60;
    if (timeOfDay >= 8 && timeOfDay < 12) {
      score += 20; // Buổi sáng rất tốt
    } else if (timeOfDay >= 14 && timeOfDay < 17) {
      score += 15; // Chiều tốt
    } else if (timeOfDay >= 12 && timeOfDay < 14) {
      score += 5; // Giờ trưa ok
    } else if (timeOfDay >= 17 && timeOfDay < 19) {
      score += 10; // Chiều muộn ok
    } else if (timeOfDay < 8) {
      score -= 15; // Quá sớm
      warnings.push('Thời gian hơi sớm');
    } else if (timeOfDay >= 19) {
      score -= 10; // Quá muộn
      warnings.push('Thời gian muộn, có thể ảnh hưởng đến nghỉ ngơi');
    }
    
    // 2. Workload của ngày
    if (workloadLevel === 'low') {
      score += 15;
    } else if (workloadLevel === 'medium') {
      score += 5;
    } else if (workloadLevel === 'high') {
      score -= 10;
      warnings.push('Ngày này đã có nhiều lịch trình');
    } else if (workloadLevel === 'overload') {
      score -= 20;
      warnings.push('Cảnh báo: Ngày này đã quá tải!');
    }
    
    // 3. Có thời gian nghỉ trước/sau không
    if (hasBreakBefore) {
      score += 10;
    } else {
      score -= 5;
      warnings.push('Không có thời gian nghỉ trước đó');
    }
    
    if (hasBreakAfter) {
      score += 10;
    }
    
    // 4. Làm việc liên tục
    if (consecutiveHours > 3) {
      score -= 15;
      warnings.push(`Đã làm việc liên tục ${Math.round(consecutiveHours * 10) / 10}h`);
    } else if (consecutiveHours > 2) {
      score -= 5;
    }
    
    // Xác định priority
    let priority: TimeSuggestion['priority'];
    if (score >= 75) priority = 'excellent';
    else if (score >= 60) priority = 'good';
    else if (score >= 40) priority = 'acceptable';
    else priority = 'poor';
    
    return { score, priority, warnings };
  };
  
  // Hàm tạo reason text
  const generateReason = (
    priority: TimeSuggestion['priority'],
    hasBreakBefore: boolean,
    hasBreakAfter: boolean,
    timeOfDay: string
  ): string => {
    const reasons: string[] = [];
    
    if (priority === 'excellent') {
      reasons.push('✨ Thời gian tối ưu');
    } else if (priority === 'good') {
      reasons.push('👍 Thời gian phù hợp');
    } else if (priority === 'acceptable') {
      reasons.push('⚠️ Thời gian chấp nhận được');
    } else {
      reasons.push('❌ Không nên chọn');
    }
    
    reasons.push(timeOfDay);
    
    if (hasBreakBefore && hasBreakAfter) {
      reasons.push('có thời gian nghỉ trước và sau');
    } else if (hasBreakBefore) {
      reasons.push('có thời gian nghỉ trước đó');
    } else if (hasBreakAfter) {
      reasons.push('có thời gian nghỉ sau đó');
    }
    
    return reasons.join(', ');
  };
  
  // Nếu chưa có lịch nào trong ngày
  if (dayEvents.length === 0) {
    const defaultTimes = [
      { hour: 9, minute: 0, desc: 'Buổi sáng' },
      { hour: 14, minute: 0, desc: 'Buổi chiều' },
      { hour: 10, minute: 30, desc: 'Giữa buổi sáng' },
    ];
    
    defaultTimes.forEach(({ hour, minute, desc }) => {
      const startTime = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
      const endDate = new Date(2000, 0, 1, hour, minute);
      endDate.setMinutes(endDate.getMinutes() + durationMinutes);
      const endTime = format(endDate, 'HH:mm');
      
      const { score, priority, warnings } = calculateScore(hour, minute, false, true, 0);
      
      suggestions.push({
        startTime,
        endTime,
        score,
        priority,
        reason: `${desc}, ngày trống rảnh`,
        warnings: warnings.length > 0 ? warnings : undefined,
      });
    });
    
    return suggestions.sort((a, b) => b.score - a.score);
  }
  
  // Tìm các khoảng trống trong ngày
  const timeSlots: Array<{ start: Date; end: Date; hasBreakBefore: boolean; hasBreakAfter: boolean; consecutiveHours: number }> = [];
  
  // Trước event đầu tiên
  const firstEvent = dayEvents[0];
  const firstStart = parse(firstEvent.startTime, 'HH:mm', new Date(2000, 0, 1));
  const morningStart = new Date(2000, 0, 1, 8, 0);
  
  if (firstStart.getTime() - morningStart.getTime() >= durationMinutes * 60 * 1000) {
    timeSlots.push({
      start: morningStart,
      end: new Date(firstStart.getTime() - 15 * 60 * 1000), // 15 phút buffer
      hasBreakBefore: true,
      hasBreakAfter: true,
      consecutiveHours: 0,
    });
  }
  
  // Giữa các events
  for (let i = 0; i < dayEvents.length - 1; i++) {
    const currentEnd = parse(dayEvents[i].endTime, 'HH:mm', new Date(2000, 0, 1));
    const nextStart = parse(dayEvents[i + 1].startTime, 'HH:mm', new Date(2000, 0, 1));
    const gap = (nextStart.getTime() - currentEnd.getTime()) / 1000 / 60;
    
    // Tính toán consecutive hours
    let consecutiveHours = 0;
    for (let j = 0; j <= i; j++) {
      consecutiveHours += calculateDuration(dayEvents[j].startTime, dayEvents[j].endTime);
      
      if (j < i) {
        const gapBetween = (
          parse(dayEvents[j + 1].startTime, 'HH:mm', new Date()).getTime() -
          parse(dayEvents[j].endTime, 'HH:mm', new Date()).getTime()
        ) / 1000 / 60;
        
        if (gapBetween >= 15) {
          consecutiveHours = 0; // Reset nếu có break
        }
      }
    }
    
    if (gap >= durationMinutes + 15) { // Cần ít nhất thêm 15 phút buffer
      const slotStart = new Date(currentEnd.getTime() + 10 * 60 * 1000); // 10 phút sau event trước
      const slotEnd = new Date(nextStart.getTime() - 10 * 60 * 1000); // 10 phút trước event sau
      
      timeSlots.push({
        start: slotStart,
        end: slotEnd,
        hasBreakBefore: gap >= 30,
        hasBreakAfter: true,
        consecutiveHours,
      });
    }
  }
  
  // Sau event cuối cùng
  const lastEvent = dayEvents[dayEvents.length - 1];
  const lastEnd = parse(lastEvent.endTime, 'HH:mm', new Date(2000, 0, 1));
  const eveningEnd = new Date(2000, 0, 1, 19, 0);
  
  if (eveningEnd.getTime() - lastEnd.getTime() >= durationMinutes * 60 * 1000) {
    // Tính consecutive hours cho slot này
    let consecutiveHours = 0;
    for (const event of dayEvents) {
      consecutiveHours += calculateDuration(event.startTime, event.endTime);
    }
    
    timeSlots.push({
      start: new Date(lastEnd.getTime() + 15 * 60 * 1000),
      end: eveningEnd,
      hasBreakBefore: (lastEnd.getHours() * 60 + lastEnd.getMinutes()) < (18 * 60),
      hasBreakAfter: true,
      consecutiveHours,
    });
  }
  
  // Tạo suggestions từ time slots
  timeSlots.forEach((slot) => {
    const slotDuration = (slot.end.getTime() - slot.start.getTime()) / 1000 / 60;
    
    // Tạo 1-2 suggestions cho mỗi slot
    const numSuggestions = slotDuration >= durationMinutes * 2 ? 2 : 1;
    
    for (let i = 0; i < numSuggestions; i++) {
      const offsetMinutes = i * Math.min(60, (slotDuration - durationMinutes) / 2);
      const suggestedStart = new Date(slot.start.getTime() + offsetMinutes * 60 * 1000);
      const suggestedEnd = new Date(suggestedStart.getTime() + durationMinutes * 60 * 1000);
      
      if (suggestedEnd <= slot.end) {
        const startTime = format(suggestedStart, 'HH:mm');
        const endTime = format(suggestedEnd, 'HH:mm');
        const hour = suggestedStart.getHours();
        const minute = suggestedStart.getMinutes();
        
        const { score, priority, warnings } = calculateScore(
          hour,
          minute,
          slot.hasBreakBefore,
          slot.hasBreakAfter,
          slot.consecutiveHours
        );
        
        let timeOfDay = '';
        if (hour >= 6 && hour < 12) timeOfDay = 'buổi sáng';
        else if (hour >= 12 && hour < 14) timeOfDay = 'giờ trưa';
        else if (hour >= 14 && hour < 18) timeOfDay = 'buổi chiều';
        else if (hour >= 18 && hour < 21) timeOfDay = 'buổi tối';
        else timeOfDay = 'đêm';
        
        suggestions.push({
          startTime,
          endTime,
          score,
          priority,
          reason: generateReason(priority, slot.hasBreakBefore, slot.hasBreakAfter, timeOfDay),
          warnings: warnings.length > 0 ? warnings : undefined,
        });
      }
    }
  });
  
  // Sắp xếp theo score và lấy top 5
  return suggestions
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);
}

// Lấy màu theo category
export function getCategoryColor(category: string): string {
  const colors: { [key: string]: string } = {
    'Công việc': 'bg-blue-500',
    'Học tập': 'bg-purple-500',
    'Cá nhân': 'bg-green-500',
    'Họp': 'bg-indigo-500',
    'Sự kiện': 'bg-pink-500',
    'Khác': 'bg-gray-500',
  };
  return colors[category] || colors['Khác'];
}

export const CATEGORIES = [
  'Công việc',
  'Học tập',
  'Cá nhân',
  'Họp',
  'Sự kiện',
  'Khác',
];

// Phân tích ảnh hưởng nếu thêm event mới vào ngày
export interface WorkloadImpact {
  willOverload: boolean;
  currentEventCount: number;
  currentTotalHours: number;
  projectedEventCount: number;
  projectedTotalHours: number;
  projectedLevel: WorkloadLevel;
  reasons: string[];
}

export function analyzeWorkloadImpact(
  events: Event[],
  date: string,
  eventDuration: number,
  excludeEventId?: string
): WorkloadImpact {
  // Lọc events của ngày đó, loại trừ event đang edit (nếu có)
  const dayEvents = events.filter(
    (e) => e.date === date && e.id !== excludeEventId
  );
  
  const currentEventCount = dayEvents.length;
  const currentTotalHours = calculateDayHours(events, date);
  const projectedEventCount = currentEventCount + 1;
  const projectedTotalHours = currentTotalHours + eventDuration;
  const projectedLevel = getWorkloadLevel(projectedTotalHours, projectedEventCount);
  
  const willOverload = projectedLevel === 'overload';
  const reasons: string[] = [];
  
  if (projectedTotalHours >= 10) {
    reasons.push(`Tổng thời gian ${projectedTotalHours.toFixed(1)}h vượt quá 10h`);
  }
  
  if (projectedEventCount >= 8) {
    reasons.push(`Số lượng lịch ${projectedEventCount} vượt quá 8 lịch`);
  }
  
  if (projectedLevel === 'high' && !willOverload) {
    reasons.push('Ngày này đã có nhiều lịch trình');
  }
  
  return {
    willOverload,
    currentEventCount,
    currentTotalHours,
    projectedEventCount,
    projectedTotalHours,
    projectedLevel,
    reasons,
  };
}

// Đề xuất các ngày thay thế có workload thấp hơn
export interface AlternativeDate {
  date: string;
  displayDate: string;
  eventCount: number;
  totalHours: number;
  level: WorkloadLevel;
}

export function suggestAlternativeDates(
  events: Event[],
  currentDate: string,
  eventDuration: number,
  daysToCheck: number = 7
): AlternativeDate[] {
  const alternatives: AlternativeDate[] = [];
  const currentDateObj = parse(currentDate, 'yyyy-MM-dd', new Date());
  
  // Check các ngày tiếp theo
  for (let i = 1; i <= daysToCheck; i++) {
    const checkDate = addDays(currentDateObj, i);
    const checkDateStr = format(checkDate, 'yyyy-MM-dd');
    
    const impact = analyzeWorkloadImpact(events, checkDateStr, eventDuration);
    
    // Chỉ đề xuất các ngày không bị overload
    if (!impact.willOverload) {
      alternatives.push({
        date: checkDateStr,
        displayDate: format(checkDate, 'EEEE, dd/MM', { locale: vi }),
        eventCount: impact.currentEventCount,
        totalHours: impact.currentTotalHours,
        level: impact.projectedLevel === 'overload' ? 'high' : impact.projectedLevel,
      });
    }
  }
  
  // Sắp xếp theo workload (thấp nhất trước)
  alternatives.sort((a, b) => {
    const levelOrder = { low: 0, medium: 1, high: 2, overload: 3 };
    const levelDiff = levelOrder[a.level] - levelOrder[b.level];
    
    if (levelDiff !== 0) return levelDiff;
    
    // Nếu cùng level, ưu tiên ngày có ít giờ hơn
    return a.totalHours - b.totalHours;
  });
  
  // Chỉ lấy top 3 ngày tốt nhất
  return alternatives.slice(0, 3);
}