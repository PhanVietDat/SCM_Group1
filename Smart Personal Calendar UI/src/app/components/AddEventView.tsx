import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { ArrowLeft, Clock, Calendar, Tag, Bell, Lightbulb, AlertCircle, Coffee, Star, TrendingUp } from 'lucide-react';
import { Event } from '@/app/types/event';
import type { TimeSuggestion } from '@/app/types/event';
import { addEvent, loadEvents } from '@/app/utils/storage';
import { ToastContainer } from './Toast';
import { OverloadWarning } from './OverloadWarning';
import { 
  CATEGORIES, 
  suggestFreeTime, 
  autoDetectImportant, 
  calculateDuration,
  findConflicts,
  suggestBreakTime,
  suggestOptimalTimes,
  analyzeWorkloadImpact,
  suggestAlternativeDates
} from '@/app/utils/eventUtils';

interface AddEventViewProps {
  onBack: () => void;
  initialDate?: Date;
}

export function AddEventView({ onBack, initialDate = new Date() }: AddEventViewProps) {
  const [formData, setFormData] = useState({
    title: '',
    date: format(initialDate, 'yyyy-MM-dd'),
    startTime: '',
    endTime: '',
    category: 'Cá nhân',
    reminder: false,
    reminderMinutes: 15, // Mặc định 15 phút
    notes: '',
  });
  
  const [suggestedTime, setSuggestedTime] = useState<string>('');
  const [optimalTimeSuggestions, setOptimalTimeSuggestions] = useState<TimeSuggestion[]>([]);
  const [showOptimalSuggestions, setShowOptimalSuggestions] = useState(false);
  const [breakSuggestion, setBreakSuggestion] = useState<string | null>(null);
  const [conflicts, setConflicts] = useState<Event[]>([]);
  const [isImportant, setIsImportant] = useState(false);
  const [autoDetectedImportant, setAutoDetectedImportant] = useState(false);
  const [manualImportant, setManualImportant] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [workloadWarning, setWorkloadWarning] = useState<{
    show: boolean;
    impact: any;
    alternatives: any[];
  } | null>(null);
  
  useEffect(() => {
    // Đề xuất thời gian khi load
    const events = loadEvents();
    const suggested = suggestFreeTime(events, formData.date);
    setSuggestedTime(suggested);
    
    // Đề xuất các thời gian tối ưu
    const duration = formData.endTime && formData.startTime
      ? calculateDuration(formData.startTime, formData.endTime)
      : 1;
    const optimalSuggestions = suggestOptimalTimes(events, formData.date, duration);
    setOptimalTimeSuggestions(optimalSuggestions);
    
    // Đề xuất thời gian nghỉ ngơi
    const breakSugg = suggestBreakTime(events, formData.date);
    setBreakSuggestion(breakSugg);
    
    // Tự động set thời gian nếu chưa có
    if (!formData.startTime) {
      setFormData((prev) => ({
        ...prev,
        startTime: suggested,
        endTime: format(new Date(`2000-01-01 ${suggested}`).setHours(new Date(`2000-01-01 ${suggested}`).getHours() + 1), 'HH:mm'),
      }));
    }
  }, [formData.date, formData.startTime, formData.endTime]);
  
  useEffect(() => {
    // Check conflicts
    if (formData.startTime && formData.endTime) {
      const events = loadEvents();
      const tempEvent: Event = {
        id: 'temp',
        title: formData.title,
        date: formData.date,
        startTime: formData.startTime,
        endTime: formData.endTime,
        category: formData.category,
        reminder: formData.reminder,
        isImportant: false,
        notes: formData.notes,
      };
      
      const foundConflicts = findConflicts(events, tempEvent);
      setConflicts(foundConflicts);
      
      // Check workload impact
      const duration = calculateDuration(formData.startTime, formData.endTime);
      const impact = analyzeWorkloadImpact(events, formData.date, duration);
      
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
      setAutoDetectedImportant(important);
      
      // Only update isImportant if user hasn't manually set it
      if (!manualImportant) {
        setIsImportant(important);
      }
    }
  }, [formData.title, formData.category, formData.startTime, formData.endTime, manualImportant]);
  
  const handleChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };
  
  const handleUseSuggestedTime = () => {
    const endTime = format(
      new Date(`2000-01-01 ${suggestedTime}`).setHours(
        new Date(`2000-01-01 ${suggestedTime}`).getHours() + 1
      ),
      'HH:mm'
    );
    setFormData((prev) => ({
      ...prev,
      startTime: suggestedTime,
      endTime,
    }));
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
    
    const newEvent: Event = {
      id: Date.now().toString(),
      title: formData.title,
      date: formData.date,
      startTime: formData.startTime,
      endTime: formData.endTime,
      category: formData.category,
      reminder: formData.reminder,
      reminderMinutes: formData.reminder ? formData.reminderMinutes : undefined,
      isImportant,
      notes: formData.notes,
    };
    
    addEvent(newEvent);
    
    // Show success message
    setToast({ message: '✅ Đã thêm lịch trình thành công!', type: 'success' });
    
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
          <h1 className="text-2xl font-bold">Thêm lịch trình</h1>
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
          
          {/* Time suggestion */}
          {suggestedTime && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <Lightbulb className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-blue-900 mb-1">
                    Đề xuất thời gian thông minh
                  </p>
                  <p className="text-sm text-blue-700 mb-2">
                    Thời gian rảnh: {suggestedTime}
                  </p>
                  <button
                    type="button"
                    onClick={handleUseSuggestedTime}
                    className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition-colors"
                  >
                    Sử dụng
                  </button>
                </div>
              </div>
            </div>
          )}
          
          {/* Time */}
          <div className="bg-white rounded-lg shadow-sm p-4">
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-gray-700">
                <Clock className="w-4 h-4 inline mr-2" />
                Thời gian *
              </label>
              {optimalTimeSuggestions.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowOptimalSuggestions(!showOptimalSuggestions)}
                  className="text-xs text-indigo-600 hover:text-indigo-700 font-medium flex items-center gap-1"
                >
                  <TrendingUp className="w-3.5 h-3.5" />
                  {showOptimalSuggestions ? 'Ẩn' : 'Xem'} gợi ý tối ưu
                </button>
              )}
            </div>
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
            
            {/* Optimal Time Suggestions */}
            {showOptimalSuggestions && optimalTimeSuggestions.length > 0 && (
              <div className="mt-4 pt-4 border-t border-gray-200 space-y-2">
                <p className="text-xs font-medium text-gray-600 mb-3">
                  🎯 Gợi ý thời gian dựa trên workload và lịch trình hiện tại:
                </p>
                {optimalTimeSuggestions.map((suggestion, index) => {
                  const priorityStyles = {
                    excellent: 'border-green-300 bg-green-50',
                    good: 'border-blue-300 bg-blue-50',
                    acceptable: 'border-yellow-300 bg-yellow-50',
                    poor: 'border-red-300 bg-red-50',
                  };
                  
                  const priorityBadgeStyles = {
                    excellent: 'bg-green-500 text-white',
                    good: 'bg-blue-500 text-white',
                    acceptable: 'bg-yellow-500 text-white',
                    poor: 'bg-red-500 text-white',
                  };
                  
                  return (
                    <div
                      key={index}
                      className={`border-2 rounded-lg p-3 ${priorityStyles[suggestion.priority]}`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm text-gray-900">
                            {suggestion.startTime} - {suggestion.endTime}
                          </span>
                          <span className={`text-xs px-2 py-0.5 rounded-full ${priorityBadgeStyles[suggestion.priority]}`}>
                            {suggestion.score}/100
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setFormData(prev => ({
                              ...prev,
                              startTime: suggestion.startTime,
                              endTime: suggestion.endTime,
                            }));
                            setShowOptimalSuggestions(false);
                          }}
                          className="text-xs px-2 py-1 bg-indigo-600 text-white rounded hover:bg-indigo-700 transition-colors flex-shrink-0"
                        >
                          Chọn
                        </button>
                      </div>
                      <p className="text-xs text-gray-700 mb-1">
                        {suggestion.reason}
                      </p>
                      {suggestion.warnings && suggestion.warnings.length > 0 && (
                        <div className="mt-1 pt-1 border-t border-current/20">
                          {suggestion.warnings.map((warning, wIndex) => (
                            <p key={wIndex} className="text-xs text-gray-600 flex items-start gap-1">
                              <span>⚠️</span>
                              <span>{warning}</span>
                            </p>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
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
                onChange={(e) => {
                  setIsImportant(e.target.checked);
                  setManualImportant(true);
                }}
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
              Thêm lịch trình
            </button>
          </div>
        </form>
      </div>
      <ToastContainer toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}