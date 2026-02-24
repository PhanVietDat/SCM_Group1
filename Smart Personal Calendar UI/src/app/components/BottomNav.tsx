import { Calendar, Plus, Settings } from 'lucide-react';

interface BottomNavProps {
  activeTab: 'calendar' | 'add' | 'settings';
  onTabChange: (tab: 'calendar' | 'add' | 'settings') => void;
}

export function BottomNav({ activeTab, onTabChange }: BottomNavProps) {
  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg safe-area-bottom">
      <div className="max-w-md mx-auto grid grid-cols-3 gap-1 px-2 py-2">
        <button
          onClick={() => onTabChange('calendar')}
          className={`
            flex flex-col items-center justify-center py-2 px-4 rounded-lg transition-all
            ${activeTab === 'calendar' 
              ? 'bg-indigo-50 text-indigo-600' 
              : 'text-gray-600 hover:bg-gray-50'
            }
          `}
        >
          <Calendar className="w-6 h-6 mb-1" />
          <span className="text-xs font-medium">Lịch</span>
        </button>
        
        <button
          onClick={() => onTabChange('add')}
          className={`
            flex flex-col items-center justify-center py-2 px-4 rounded-lg transition-all
            ${activeTab === 'add' 
              ? 'bg-indigo-50 text-indigo-600' 
              : 'text-gray-600 hover:bg-gray-50'
            }
          `}
        >
          <div className={`
            p-2 rounded-full mb-1
            ${activeTab === 'add' ? 'bg-indigo-600' : 'bg-gray-200'}
          `}>
            <Plus className={`w-5 h-5 ${activeTab === 'add' ? 'text-white' : 'text-gray-600'}`} />
          </div>
          <span className="text-xs font-medium">Thêm</span>
        </button>
        
        <button
          onClick={() => onTabChange('settings')}
          className={`
            flex flex-col items-center justify-center py-2 px-4 rounded-lg transition-all
            ${activeTab === 'settings' 
              ? 'bg-indigo-50 text-indigo-600' 
              : 'text-gray-600 hover:bg-gray-50'
            }
          `}
        >
          <Settings className="w-6 h-6 mb-1" />
          <span className="text-xs font-medium">Cài đặt</span>
        </button>
      </div>
    </div>
  );
}
