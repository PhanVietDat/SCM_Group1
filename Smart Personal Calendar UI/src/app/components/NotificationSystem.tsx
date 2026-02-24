import { useEffect, useState, useRef } from 'react';
import { format, parse, isToday, isBefore, differenceInMinutes } from 'date-fns';
import { Bell, X } from 'lucide-react';
import { Event } from '@/app/types/event';
import { loadEvents } from '@/app/utils/storage';

interface Notification {
  id: string;
  event: Event;
  message: string;
  timestamp: number;
}

export function NotificationSystem() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [hasPermission, setHasPermission] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const notifiedEventsRef = useRef<Map<string, Set<number>>>(new Map()); // eventId -> Set of minute markers
  const importantRepeatIntervalRef = useRef<Map<string, NodeJS.Timeout>>(new Map());
  
  useEffect(() => {
    // Request notification permission
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().then((permission) => {
        setHasPermission(permission === 'granted');
      });
    } else if ('Notification' in window && Notification.permission === 'granted') {
      setHasPermission(true);
    }
    
    // Create audio element for notification sound - improved bell sound
    const audio = new Audio();
    // Using a more pleasant notification sound
    audio.src = 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYHGGm98OScTgwOUKrk8LdnHQU2jdXzzn0vBSF1xe/glEILElyx6OyrWBUIQ5zd8sFuIwUrgs/y2Ik3Bxdpu/DonjEND0+p5PC5aB4FNYzU8899MAcec8Tv45ZFDBFastfzrFsXCEKb3fLDcSYGK4LO8tmJOAcXarvw6J4yDg5Pq+Twu2sjBTSL0/PPfjEIHnLE7+OWTQ0PVrLW86xeGQc/m9zzwXMpBiuCzvLaiToIFmm88OifMw8NTqzm8L1tJQUzi9Hzz4A0CB1xxO7kl08OD1ex1vOsXhsGPpvb8sFzKgYrgs/y2Yk6CBVpvO/ooTUODU2s5+/AbSYEMovQ8s+CPAcbcMPu5JdQEA9WstXzrWEcBj6a2vLBdCsGKoLO8tmJOwcUaLzv6KI1Dw1NrOfu';
    audioRef.current = audio;
    
    // Check for upcoming events every 30 seconds for more accurate timing
    const interval = setInterval(() => {
      checkUpcomingEvents();
    }, 30000); // Check every 30 seconds
    
    // Initial check
    checkUpcomingEvents();
    
    return () => {
      clearInterval(interval);
      // Clean up all repeat intervals
      importantRepeatIntervalRef.current.forEach((interval) => clearInterval(interval));
    };
  }, []);
  
  const playNotificationSound = (times: number = 1) => {
    if (audioRef.current) {
      for (let i = 0; i < times; i++) {
        setTimeout(() => {
          audioRef.current?.play().catch((error) => {
            console.log('Could not play notification sound:', error);
          });
        }, i * 400);
      }
    }
  };
  
  const addNotification = (event: Event, message: string, minuteMarker: number) => {
    const notificationId = `${event.id}-${minuteMarker}-${Date.now()}`;
    
    const newNotification: Notification = {
      id: notificationId,
      event,
      message,
      timestamp: Date.now(),
    };
    
    setNotifications((prev) => [...prev, newNotification]);
    
    // Play sound (multiple beeps for important events)
    if (event.isImportant) {
      playNotificationSound(3);
    } else {
      playNotificationSound(1);
    }
    
    // Show browser notification if permission granted
    if (hasPermission && 'Notification' in window) {
      const browserNotif = new Notification('Lịch Cá Nhân Thông Minh', {
        body: message,
        icon: '/icon.png',
        tag: notificationId,
        requireInteraction: event.isImportant, // Important events stay until dismissed
      });
      
      // Auto-close non-important notifications after 10 seconds
      if (!event.isImportant) {
        setTimeout(() => browserNotif.close(), 10000);
      }
    }
    
    // For important events, set up repeating notifications every 2 minutes
    if (event.isImportant && !importantRepeatIntervalRef.current.has(event.id)) {
      const repeatInterval = setInterval(() => {
        // Check if event has started or passed
        const now = new Date();
        const eventDateTime = parse(
          `${event.date} ${event.startTime}`,
          'yyyy-MM-dd HH:mm',
          new Date()
        );
        
        if (isBefore(eventDateTime, now)) {
          // Event has started or passed, stop repeating
          const interval = importantRepeatIntervalRef.current.get(event.id);
          if (interval) {
            clearInterval(interval);
            importantRepeatIntervalRef.current.delete(event.id);
          }
          return;
        }
        
        // Add another notification
        const minutesUntil = differenceInMinutes(eventDateTime, now);
        addNotification(
          event,
          `⚠️ NHẮC LẠI: Lịch quan trọng - còn ${minutesUntil} phút - "${event.title}"`,
          -1 // Special marker for repeat notifications
        );
      }, 120000); // Repeat every 2 minutes
      
      importantRepeatIntervalRef.current.set(event.id, repeatInterval);
    }
  };
  
  const checkUpcomingEvents = () => {
    const events = loadEvents();
    const now = new Date();
    
    events.forEach((event) => {
      // Only check events with reminder enabled
      if (!event.reminder) return;
      
      // Check if event is today
      const eventDate = parse(event.date, 'yyyy-MM-dd', new Date());
      if (!isToday(eventDate)) return;
      
      // Parse event start time
      const eventDateTime = parse(
        `${event.date} ${event.startTime}`,
        'yyyy-MM-dd HH:mm',
        new Date()
      );
      
      // Check if event is in the future (or just started)
      if (isBefore(eventDateTime, now)) {
        // Clean up repeat interval if event has passed
        const interval = importantRepeatIntervalRef.current.get(event.id);
        if (interval) {
          clearInterval(interval);
          importantRepeatIntervalRef.current.delete(event.id);
        }
        return;
      }
      
      // Calculate minutes until event
      const minutesUntil = differenceInMinutes(eventDateTime, now);
      
      // Get reminder time from event or default to 15 minutes
      const reminderMinutes = event.reminderMinutes || 15;
      
      // Initialize the notified set for this event if it doesn't exist
      if (!notifiedEventsRef.current.has(event.id)) {
        notifiedEventsRef.current.set(event.id, new Set());
      }
      
      const notifiedMinutes = notifiedEventsRef.current.get(event.id)!;
      
      // For important events, notify multiple times
      if (event.isImportant) {
        // Notify at: reminderMinutes, 10 min, 5 min, 1 min, and at start
        const checkpoints = [reminderMinutes, 10, 5, 1, 0];
        
        for (const checkpoint of checkpoints) {
          if (minutesUntil <= checkpoint && !notifiedMinutes.has(checkpoint)) {
            let message = '';
            if (checkpoint === 0) {
              message = `🔔 QUAN TRỌNG: Lịch trình "${event.title}" đã bắt đầu!`;
            } else if (checkpoint === 1) {
              message = `⚠️ QUAN TRỌNG: Còn 1 phút nữa - "${event.title}"`;
            } else {
              message = `⚠️ QUAN TRỌNG: Còn ${checkpoint} phút - "${event.title}" (${event.startTime})`;
            }
            
            addNotification(event, message, checkpoint);
            notifiedMinutes.add(checkpoint);
            break; // Only add one notification per check
          }
        }
      } else {
        // Normal events: notify only at reminderMinutes and at start
        if (minutesUntil <= 0 && !notifiedMinutes.has(0)) {
          addNotification(event, `🔔 Lịch trình "${event.title}" đã bắt đầu!`, 0);
          notifiedMinutes.add(0);
        } else if (minutesUntil <= reminderMinutes && minutesUntil > 0 && !notifiedMinutes.has(reminderMinutes)) {
          addNotification(
            event,
            `⏰ Còn ${reminderMinutes} phút nữa: "${event.title}" (${event.startTime})`,
            reminderMinutes
          );
          notifiedMinutes.add(reminderMinutes);
        }
      }
    });
  };
  
  const dismissNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };
  
  const dismissAll = () => {
    setNotifications([]);
  };
  
  const dismissImportantEvent = (eventId: string) => {
    // Stop repeating notifications for this event
    const interval = importantRepeatIntervalRef.current.get(eventId);
    if (interval) {
      clearInterval(interval);
      importantRepeatIntervalRef.current.delete(eventId);
    }
    
    // Dismiss all notifications for this event
    setNotifications((prev) => prev.filter((n) => n.event.id !== eventId));
  };
  
  if (notifications.length === 0) return null;
  
  return (
    <div className="fixed top-4 left-0 right-0 z-50 flex flex-col items-center gap-2 px-4 pointer-events-none">
      {notifications.map((notification) => (
        <div
          key={notification.id}
          className={`rounded-lg shadow-2xl p-4 max-w-md w-full border-l-4 pointer-events-auto animate-in slide-in-from-top duration-300 ${
            notification.event.isImportant
              ? 'bg-amber-50 border-amber-600'
              : 'bg-white border-indigo-600'
          }`}
        >
          <div className="flex items-start gap-3">
            <div
              className={`p-2 rounded-full flex-shrink-0 ${
                notification.event.isImportant ? 'bg-amber-100 animate-pulse' : 'bg-indigo-100'
              }`}
            >
              <Bell
                className={`w-5 h-5 ${
                  notification.event.isImportant ? 'text-amber-600' : 'text-indigo-600'
                }`}
              />
            </div>
            <div className="flex-1 min-w-0">
              <p
                className={`text-sm font-medium mb-1 ${
                  notification.event.isImportant ? 'text-amber-900' : 'text-gray-900'
                }`}
              >
                {notification.message}
              </p>
              {notification.event.category && (
                <p
                  className={`text-xs ${
                    notification.event.isImportant ? 'text-amber-600' : 'text-gray-500'
                  }`}
                >
                  {notification.event.category}
                </p>
              )}
              {notification.event.isImportant && (
                <button
                  onClick={() => dismissImportantEvent(notification.event.id)}
                  className="mt-2 text-xs text-amber-700 hover:text-amber-800 font-medium underline"
                >
                  Tắt tất cả nhắc nhở cho lịch này
                </button>
              )}
            </div>
            <button
              onClick={() => dismissNotification(notification.id)}
              className="flex-shrink-0 p-1 hover:bg-gray-100 rounded transition-colors"
            >
              <X className="w-4 h-4 text-gray-500" />
            </button>
          </div>
        </div>
      ))}
      
      {notifications.length > 1 && (
        <button
          onClick={dismissAll}
          className="text-xs text-indigo-600 hover:text-indigo-700 font-medium pointer-events-auto bg-white px-3 py-1 rounded-full shadow-md"
        >
          Đóng tất cả
        </button>
      )}
    </div>
  );
}
