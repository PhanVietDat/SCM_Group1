import { Event } from '@/app/types/event';

const STORAGE_KEY = 'smart_calendar_events';

export function loadEvents(): Event[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error loading events:', error);
    return [];
  }
}

export function saveEvents(events: Event[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
  } catch (error) {
    console.error('Error saving events:', error);
  }
}

export function addEvent(event: Event): void {
  const events = loadEvents();
  events.push(event);
  saveEvents(events);
}

export function updateEvent(id: string, updatedEvent: Event): void {
  const events = loadEvents();
  const index = events.findIndex((e) => e.id === id);
  if (index !== -1) {
    events[index] = updatedEvent;
    saveEvents(events);
  }
}

export function deleteEvent(id: string): void {
  const events = loadEvents();
  const filtered = events.filter((e) => e.id !== id);
  saveEvents(filtered);
}
