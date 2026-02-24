import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { ArrowLeft, Clock, Calendar, Tag, Bell, AlertCircle, Lightbulb, Star, Coffee } from 'lucide-react';
import { Event } from '@/app/types/event';
import { updateEvent, loadEvents } from '@/app/utils/storage';
import { ToastContainer } from './Toast';
import { OverloadWarning } from './OverloadWarning';
import { 
  CATEGORIES, 
  autoDetectImportant, 
  calculateDuration,
  findConflicts,
  suggestBreakTime,
  analyzeWorkloadImpact,
  suggestAlternativeDates
} from '@/app/utils/eventUtils';

interface EditEventViewProps {
  event: Event;
  onBack: () => void;
}

export function EditEventView({ event, onBack }: EditEventViewProps) {
  const [formData, setFormData] = useState({
    title: event.title,
    date: event.date,
    startTime: event.startTime,
    endTime: event.endTime,
    category: event.category,
    reminder: event.reminder,
    reminderMinutes: event.reminderMinutes || 15,
    notes: event.notes || '',
  });
  
  const [conflicts, setConflicts] = useState<Event[]>([]);
  const [isImportant, setIsImportant] = useState(event.isImportant);
  const [breakSuggestion, setBreakSuggestion] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [workloadWarning, setWorkloadWarning] = useState<{
    show: boolean;
    impact: any;
    alternatives: any[];
  } | null>(null);
  
  useEffect(() => {
    // Đề xuất thời gian nghỉ ngơi
    const events = loadEvents();
    const breakSugg = suggestBreakTime(events, formData.date);
    setBreakSuggestion(breakSugg);
  }, [formData.date]);
  
  useEffect(() => {
    // Check conflicts
    if (formData.startTime && formData.endTime) {
      const events = loadEvents();
      const tempEvent: Event = {
        ...event,
        title: formData.title,
        date: formData.date,
        startTime: formData.startTime,
        endTime: formData.endTime,
        category: formData.category,
        reminder: formData.reminder,
        notes: formData.notes,
      };
      
      const foundConflicts = findConflicts(events, tempEvent, event.id);
      setConflicts(foundConflicts);
      
      // Check workload impact (exclude current event from calculation)
      const duration = calculateDuration(formData.startTime, formData.endTime);
      const impact = analyzeWorkloadImpact(events, formData.date, duration, event.id);
      
      if (impact.willOverload) {
        const alternatives = suggestAlternativeDates(events, formData.date, duration);
        setWorkloadWarning({
          show: true,
          impact,
          alternatives,
        });
      } else {
        setWorkloadWarning(null);
      }
    }
  }, [formData.startTime, formData.endTime, formData.date]);
  
  useEffect(() => {
    // Auto detect important
    if (formData.title && formData.startTime && formData.endTime) {
      const duration = calculateDuration(formData.startTime, formData.endTime);
      const important = autoDetectImportant(formData.title, formData.category, duration);
      setIsImportant(important);
    }
  }, [formData.title, formData.category, formData.startTime, formData.endTime]);
  
  const handleChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };
  
  const handleSelectAlternativeDate = (newDate: string) => {
    setFormData((prev) => ({ ...prev, date: newDate }));
    setWorkloadWarning(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title || !formData.startTime || !formData.endTime) {
      setToast({ message: 'Vui lòng điền đầy đủ thông tin!', type: 'error' });
      return;
    }
    
    // Validate time
    if (formData.startTime >= formData.endTime) {
      setToast({ message: 'Giờ kết thúc phải sau giờ bắt đầu!', type: 'error' });
      return;
    }
    
    const updatedEvent: Event = {
      ...event,
      title: formData.title,
      date: formData.date,
      startTime: formData.startTime,
      endTime: formData.endTime,
      category: formData.category,
      reminder: formData.reminder,
      reminderMinutes: formData.reminderMinutes,
      isImportant,
      notes: formData.notes,
    };
    
    updateEvent(event.id, updatedEvent);
    
    // Show success message
    setToast({ message: '✅ Đã cập nhật lịch trình thành công!', type: 'success' });
    
    onBack();
  };
  
  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-6 shadow-lg">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 hover:bg-white/20 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-2xl font-bold">Chỉnh sửa lịch trình</h1>
        </div>
      </div>
      
      {/* Form */}
      <div className="flex-1 overflow-auto p-4">
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Title */}
          <div className="bg-white rounded-lg shadow-sm p-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tiêu đề *
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => handleChange('title', e.target.value)}
              placeholder="Nhập tiêu đề lịch trình..."
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
            />
            {isImportant && formData.title && (
              <div className="mt-2 flex items-center gap-2 text-sm text-amber-600">
                <Lightbulb className="w-4 h-4" />
                <span>Đã tự động đánh dấu là quan trọng ⭐</span>
              </div>
            )}
          </div>
          
          {/* Date */}
          <div className="bg-white rounded-lg shadow-sm p-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Calendar className="w-4 h-4 inline mr-2" />
              Ngày *
            </label>
            <input
              type="date"
              value={formData.date}
              onChange={(e) => handleChange('date', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
            />
          </div>
          
          {/* Time */}
          <div className="bg-white rounded-lg shadow-sm p-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Clock className="w-4 h-4 inline mr-2" />
              Thời gian *
            </label>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-gray-500 mb-1">Bắt đầu</label>
                <input
                  type="time"
                  value={formData.startTime}
                  onChange={(e) => handleChange('startTime', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Kết thúc</label>
                <input
                  type="time"
                  value={formData.endTime}
                  onChange={(e) => handleChange('endTime', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                />
              </div>
            </div>
          </div>
          
          {/* Break time suggestion */}
          {breakSuggestion && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <Coffee className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-amber-900 mb-2">
                    ☕ Đề xuất thời gian nghỉ ngơi
                  </p>
                  <div className="text-sm text-amber-700 whitespace-pre-line">
                    {breakSuggestion}
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {/* Conflicts warning */}
          {conflicts.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-red-900 mb-1">
                    ⚠️ Phát hiện xung đột lịch trình!
                  </p>
                  <p className="text-sm text-red-700">
                    Trùng với: {conflicts.map((c) => c.title).join(', ')}
                  </p>
                </div>
              </div>
            </div>
          )}
          
          {/* Workload overload warning */}
          {workloadWarning?.show && (
            <OverloadWarning
              currentDate={formData.date}
              currentEventCount={workloadWarning.impact.currentEventCount}
              currentTotalHours={workloadWarning.impact.currentTotalHours}
              newEventDuration={calculateDuration(formData.startTime, formData.endTime)}
              alternativeDates={workloadWarning.alternatives}
              onSelectDate={handleSelectAlternativeDate}
            />
          )}
          
          {/* Category */}
          <div className="bg-white rounded-lg shadow-sm p-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Tag className="w-4 h-4 inline mr-2" />
              Danh mục
            </label>
            <select
              value={formData.category}
              onChange={(e) => handleChange('category', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none bg-white"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
          
          {/* Important Toggle */}
          <div className="bg-white rounded-lg shadow-sm p-4">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={isImportant}
                onChange={(e) => setIsImportant(e.target.checked)}
                className="w-5 h-5 text-amber-600 border-gray-300 rounded focus:ring-amber-500"
              />
              <div className="flex items-center gap-2">
                <Star className="w-5 h-5 text-amber-600 fill-current" />
                <span className="text-sm font-medium text-gray-700">
                  Đánh dấu lịch quan trọng
                </span>
              </div>
            </label>
            {isImportant && (
              <p className="mt-2 ml-8 text-xs text-amber-600">
                ⚠️ Lịch quan trọng sẽ được nhắc nhở nhiều lần liên tục cho đến khi bạn tắt thông báo
              </p>
            )}
          </div>
          
          {/* Reminder */}
          <div className="bg-white rounded-lg shadow-sm p-4 space-y-3">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.reminder}
                onChange={(e) => handleChange('reminder', e.target.checked)}
                className="w-5 h-5 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
              />
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-gray-700" />
                <span className="text-sm font-medium text-gray-700">
                  Bật nhắc nhở thông minh
                </span>
              </div>
            </label>
            
            {/* Reminder Minutes Selector */}
            {formData.reminder && (
              <div className="ml-8 pt-2">
                <label className="block text-sm text-gray-600 mb-2">
                  Nhắc nhở trước:
                </label>
                <select
                  value={formData.reminderMinutes}
                  onChange={(e) => handleChange('reminderMinutes', Number(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none bg-white text-sm"
                >
                  <option value={5}>5 phút</option>
                  <option value={10}>10 phút</option>
                  <option value={15}>15 phút</option>
                  <option value={30}>30 phút</option>
                  <option value={60}>1 giờ</option>
                </select>
                {isImportant && (
                  <p className="mt-2 text-xs text-amber-600">
                    💡 Lịch quan trọng sẽ được nhắc nhở nhiều lần
                  </p>
                )}
              </div>
            )}
          </div>
          
          {/* Notes */}
          <div className="bg-white rounded-lg shadow-sm p-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Ghi chú
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => handleChange('notes', e.target.value)}
              placeholder="Thêm ghi chú..."
              rows={3}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none resize-none"
            />
          </div>
          
          {/* Submit button */}
          <div className="sticky bottom-0 bg-gray-50 pt-4 pb-20">
            <button
              type="submit"
              className="w-full py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg"
            >
              Cập nhật lịch trình
            </button>
          </div>
        </form>
      </div>
      <ToastContainer toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}