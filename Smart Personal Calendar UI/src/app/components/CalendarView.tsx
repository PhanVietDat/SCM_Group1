import { useState, useEffect } from 'react';
import { format, addMonths, subMonths } from 'date-fns';
import { vi } from 'date-fns/locale';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react';
import { Event } from '@/app/types/event';
import { MonthCalendar } from './MonthCalendar';
import { EventCard } from './EventCard';
import { WorkloadIndicator } from './WorkloadIndicator';
import { DeleteConfirmDialog } from './DeleteConfirmDialog';
import { loadEvents, deleteEvent as deleteEventStorage } from '@/app/utils/storage';
import { calculateDayHours, getWorkloadLevel, findConflicts, suggestBreakTime } from '@/app/utils/eventUtils';

interface CalendarViewProps {
  onAddEvent: () => void;
  onEditEvent: (event: Event) => void;
  selectedDate: Date;
  onDateChange: (date: Date) => void;
}

export function CalendarView({ onAddEvent, onEditEvent, selectedDate: initialSelectedDate, onDateChange }: CalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(initialSelectedDate);
  const [selectedDate, setSelectedDate] = useState(initialSelectedDate);
  const [events, setEvents] = useState<Event[]>([]);
  const [deleteDialog, setDeleteDialog] = useState<{ isOpen: boolean; event: Event | null }>({
    isOpen: false,
    event: null,
  });
  
  useEffect(() => {
    loadEventsData();
  }, []);
  
  // Reload events when component receives focus
  useEffect(() => {
    const handleFocus = () => {
      loadEventsData();
    };
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, []);
  
  const loadEventsData = () => {
    const loadedEvents = loadEvents();
    setEvents(loadedEvents);
  };
  
  const handlePrevMonth = () => {
    setCurrentDate(subMonths(currentDate, 1));
  };
  
  const handleNextMonth = () => {
    setCurrentDate(addMonths(currentDate, 1));
  };
  
  const handleSelectDate = (date: Date) => {
    setSelectedDate(date);
    onDateChange(date);
  };
  
  const handleDeleteClick = (event: Event) => {
    setDeleteDialog({ isOpen: true, event });
  };
  
  const handleConfirmDelete = () => {
    if (deleteDialog.event) {
      deleteEventStorage(deleteDialog.event.id);
      loadEventsData();
      setDeleteDialog({ isOpen: false, event: null });
    }
  };
  
  const handleCancelDelete = () => {
    setDeleteDialog({ isOpen: false, event: null });
  };
  
  // Lấy events của ngày được chọn
  const selectedDateStr = format(selectedDate, 'yyyy-MM-dd');
  const dayEvents = events
    .filter((e) => e.date === selectedDateStr)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));
  
  // Tính workload
  const hours = calculateDayHours(events, selectedDateStr);
  const level = getWorkloadLevel(hours, dayEvents.length);
  const breakSuggestion = suggestBreakTime(events, selectedDateStr);
  
  // Kiểm tra xung đột
  const getEventConflicts = (event: Event) => {
    return findConflicts(events, event).length > 0;
  };
  
  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-6 shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold">Lịch của tôi</h1>
          <CalendarIcon className="w-6 h-6" />
        </div>
        
        <div className="flex items-center justify-between">
          <button
            onClick={handlePrevMonth}
            className="p-2 hover:bg-white/20 rounded-lg transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          
          <button
            onClick={() => {
              setCurrentDate(new Date());
              setSelectedDate(new Date());
            }}
            className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors font-medium"
          >
            Hôm nay
          </button>
          
          <button
            onClick={handleNextMonth}
            className="p-2 hover:bg-white/20 rounded-lg transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
      
      {/* Content */}
      <div className="flex-1 overflow-auto p-4 space-y-4">
        {/* Calendar */}
        <MonthCalendar
          currentDate={currentDate}
          selectedDate={selectedDate}
          events={events}
          onSelectDate={handleSelectDate}
        />
        
        {/* Selected date info */}
        <div className="bg-white rounded-lg shadow-sm p-4">
          <h2 className="font-semibold text-lg mb-2">
            {format(selectedDate, 'EEEE, d MMMM yyyy', { locale: vi })}
          </h2>
          
          {dayEvents.length > 0 && (
            <WorkloadIndicator
              level={level}
              hours={hours}
              eventCount={dayEvents.length}
              breakSuggestion={breakSuggestion}
            />
          )}
        </div>
        
        {/* Events list */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold">
              Lịch trình ({dayEvents.length})
            </h3>
            <button
              onClick={onAddEvent}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium"
            >
              + Thêm
            </button>
          </div>
          
          {dayEvents.length === 0 ? (
            <div className="bg-white rounded-lg shadow-sm p-8 text-center">
              <CalendarIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">Không có lịch trình nào</p>
              <button
                onClick={onAddEvent}
                className="mt-4 px-4 py-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors text-sm font-medium"
              >
                Thêm lịch trình mới
              </button>
            </div>
          ) : (
            <div>
              {dayEvents.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                  onEdit={onEditEvent}
                  onDelete={() => handleDeleteClick(event)}
                  hasConflict={getEventConflicts(event)}
                />
              ))}
            </div>
          )}
        </div>
      </div>
      
      {/* Delete confirmation dialog */}
      <DeleteConfirmDialog
        isOpen={deleteDialog.isOpen}
        eventTitle={deleteDialog.event?.title || ''}
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
    </div>
  );
}