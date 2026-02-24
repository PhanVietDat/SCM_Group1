import { useState, useEffect } from 'react';
import { CalendarView } from './components/CalendarView';
import { AddEventView } from './components/AddEventView';
import { EditEventView } from './components/EditEventView';
import { SettingsView } from './components/SettingsView';
import { BottomNav } from './components/BottomNav';
import { NotificationSystem } from './components/NotificationSystem';
import { Event } from './types/event';

type Screen = 'calendar' | 'add' | 'edit' | 'settings';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('calendar');
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [refreshKey, setRefreshKey] = useState(0);
  
  // Load initial data and create sample events if empty
  useEffect(() => {
    const events = localStorage.getItem('smart_calendar_events');
    if (!events || JSON.parse(events).length === 0) {
      // Create sample data
      const today = new Date();
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      
      const sampleEvents: Event[] = [
        {
          id: '1',
          title: 'Họp team buổi sáng',
          date: today.toISOString().split('T')[0],
          startTime: '09:00',
          endTime: '10:30',
          category: 'Công việc',
          reminder: true,
          isImportant: true,
          notes: 'Thảo luận về dự án mới',
        },
        {
          id: '2',
          title: 'Học tiếng Anh',
          date: today.toISOString().split('T')[0],
          startTime: '14:00',
          endTime: '15:30',
          category: 'Học tập',
          reminder: true,
          isImportant: false,
        },
        {
          id: '3',
          title: 'Tập thể dục',
          date: today.toISOString().split('T')[0],
          startTime: '18:00',
          endTime: '19:00',
          category: 'Cá nhân',
          reminder: true,
          isImportant: false,
        },
        {
          id: '4',
          title: 'Phỏng vấn ứng viên',
          date: tomorrow.toISOString().split('T')[0],
          startTime: '10:00',
          endTime: '11:00',
          category: 'Công việc',
          reminder: true,
          isImportant: true,
          notes: 'Vị trí Senior Developer',
        },
        {
          id: '5',
          title: 'Deadline báo cáo',
          date: tomorrow.toISOString().split('T')[0],
          startTime: '15:00',
          endTime: '17:00',
          category: 'Công việc',
          reminder: true,
          isImportant: true,
        },
      ];
      
      localStorage.setItem('smart_calendar_events', JSON.stringify(sampleEvents));
    }
  }, []);
  
  const handleAddEvent = () => {
    setCurrentScreen('add');
  };
  
  const handleEditEvent = (event: Event) => {
    setEditingEvent(event);
    setCurrentScreen('edit');
  };
  
  const handleBackToCalendar = () => {
    setCurrentScreen('calendar');
    setEditingEvent(null);
    setRefreshKey(prev => prev + 1); // Force refresh calendar
  };
  
  const handleTabChange = (tab: 'calendar' | 'add' | 'settings') => {
    if (tab === 'add') {
      setCurrentScreen('add');
    } else if (tab === 'settings') {
      setCurrentScreen('settings');
    } else {
      setCurrentScreen('calendar');
      setEditingEvent(null);
    }
  };
  
  return (
    <div className="h-screen max-w-md mx-auto bg-gray-50 overflow-hidden relative">
      {/* Notification System */}
      <NotificationSystem />
      
      {/* Main content */}
      <div className="h-full pb-16">
        {currentScreen === 'calendar' && (
          <CalendarView
            key={refreshKey}
            onAddEvent={handleAddEvent}
            onEditEvent={handleEditEvent}
            selectedDate={selectedDate}
            onDateChange={setSelectedDate}
          />
        )}
        
        {currentScreen === 'add' && (
          <AddEventView
            onBack={handleBackToCalendar}
            initialDate={selectedDate}
          />
        )}
        
        {currentScreen === 'edit' && editingEvent && (
          <EditEventView
            event={editingEvent}
            onBack={handleBackToCalendar}
          />
        )}
        
        {currentScreen === 'settings' && (
          <SettingsView />
        )}
      </div>
      
      {/* Bottom navigation */}
      <BottomNav
        activeTab={
          currentScreen === 'edit' ? 'calendar' :
          currentScreen === 'add' ? 'add' :
          currentScreen === 'settings' ? 'settings' : 'calendar'
        }
        onTabChange={handleTabChange}
      />
    </div>
  );
}