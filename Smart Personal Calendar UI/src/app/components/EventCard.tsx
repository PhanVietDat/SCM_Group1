import { Event } from '@/app/types/event';
import { getCategoryColor } from '@/app/utils/eventUtils';
import { Clock, Bell, AlertCircle, Edit2, Trash2 } from 'lucide-react';

interface EventCardProps {
  event: Event;
  onEdit: (event: Event) => void;
  onDelete: () => void;
  hasConflict?: boolean;
}

export function EventCard({ event, onEdit, onDelete, hasConflict }: EventCardProps) {
  const categoryColor = getCategoryColor(event.category);
  
  return (
    <div className={`
      bg-white rounded-lg shadow-sm p-4 mb-3 border-l-4
      ${event.isImportant ? 'border-red-500' : 'border-indigo-500'}
      ${hasConflict ? 'ring-2 ring-red-300' : ''}
    `}>
      <div className="flex items-start justify-between mb-2">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-medium text-gray-900">{event.title}</h3>
            {event.isImportant && (
              <span className="text-red-500 text-xs">⭐</span>
            )}
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
            <Clock className="w-4 h-4" />
            <span>{event.startTime} - {event.endTime}</span>
          </div>
        </div>
        
        <div className="flex gap-2">
          <button
            onClick={() => onEdit(event)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <Edit2 className="w-4 h-4 text-gray-600" />
          </button>
          <button
            onClick={() => onDelete()}
            className="p-2 hover:bg-red-50 rounded-lg transition-colors"
          >
            <Trash2 className="w-4 h-4 text-red-600" />
          </button>
        </div>
      </div>
      
      <div className="flex items-center gap-3 flex-wrap">
        <span className={`px-2 py-1 rounded text-xs text-white ${categoryColor}`}>
          {event.category}
        </span>
        
        {event.reminder && (
          <span className="flex items-center gap-1 text-xs text-gray-600">
            <Bell className="w-3 h-3" />
            Nhắc nhở
          </span>
        )}
        
        {hasConflict && (
          <span className="flex items-center gap-1 text-xs text-red-600">
            <AlertCircle className="w-3 h-3" />
            Xung đột
          </span>
        )}
      </div>
      
      {event.notes && (
        <p className="mt-2 text-sm text-gray-600">{event.notes}</p>
      )}
    </div>
  );
}