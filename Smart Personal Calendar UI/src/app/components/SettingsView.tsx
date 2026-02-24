import { Calendar, Info, Trash2, AlertCircle } from 'lucide-react';
import { useState } from 'react';
import { loadEvents, saveEvents } from '@/app/utils/storage';

interface SettingsViewProps {
  onBack?: () => void;
}

export function SettingsView({ onBack }: SettingsViewProps) {
  const [showClearDialog, setShowClearDialog] = useState(false);
  const events = loadEvents();
  
  const handleClearAllData = () => {
    saveEvents([]);
    setShowClearDialog(false);
    window.location.reload();
  };
  
  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-6 shadow-lg">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold">Cài đặt</h1>
        </div>
      </div>
      
      {/* Content */}
      <div className="flex-1 overflow-auto p-4 space-y-4 pb-24">
        {/* App info */}
        <div className="bg-white rounded-lg shadow-sm p-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-indigo-100 rounded-full">
              <Calendar className="w-6 h-6 text-indigo-600" />
            </div>
            <div>
              <h2 className="font-semibold text-lg">Lịch Cá Nhân Thông Minh</h2>
              <p className="text-sm text-gray-500">Phiên bản 1.0.0</p>
            </div>
          </div>
          
          <p className="text-sm text-gray-600">
            Ứng dụng quản lý lịch trình cá nhân với tính năng thông minh, giúp bạn sắp xếp công việc hiệu quả.
          </p>
        </div>
        
        {/* Features */}
        <div className="bg-white rounded-lg shadow-sm p-4">
          <h3 className="font-semibold mb-3 flex items-center gap-2">
            <Info className="w-5 h-5 text-indigo-600" />
            Tính năng thông minh
          </h3>
          <ul className="space-y-2 text-sm text-gray-600">
            <li className="flex items-start gap-2">
              <span className="text-indigo-600">✓</span>
              <span>Phát hiện xung đột lịch trình tự động</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-indigo-600">✓</span>
              <span>Đề xuất thời gian trống hợp lý</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-indigo-600">✓</span>
              <span>Tự động đánh dấu lịch trình quan trọng</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-indigo-600">✓</span>
              <span>Chỉ báo khối lượng công việc hàng ngày</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-indigo-600">✓</span>
              <span>Cảnh báo ngày quá tải</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-indigo-600">✓</span>
              <span>Đề xuất thời gian nghỉ ngơi</span>
            </li>
          </ul>
        </div>
        
        {/* Statistics */}
        <div className="bg-white rounded-lg shadow-sm p-4">
          <h3 className="font-semibold mb-3">Thống kê</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Tổng số lịch trình:</span>
              <span className="font-medium">{events.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Lịch trình quan trọng:</span>
              <span className="font-medium">{events.filter(e => e.isImportant).length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Có nhắc nhở:</span>
              <span className="font-medium">{events.filter(e => e.reminder).length}</span>
            </div>
          </div>
        </div>
        
        {/* Data management */}
        <div className="bg-white rounded-lg shadow-sm p-4">
          <h3 className="font-semibold mb-3">Quản lý dữ liệu</h3>
          <button
            onClick={() => setShowClearDialog(true)}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors font-medium"
          >
            <Trash2 className="w-5 h-5" />
            Xóa toàn bộ dữ liệu
          </button>
          <p className="mt-2 text-xs text-gray-500">
            Dữ liệu được lưu trữ cục bộ trên thiết bị của bạn
          </p>
        </div>
        
        {/* Info */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-blue-900">
              <p className="font-medium mb-1">Lưu ý</p>
              <p>
                Ứng dụng này không yêu cầu đăng nhập và lưu trữ dữ liệu cục bộ trên thiết bị của bạn. 
                Dữ liệu sẽ bị mất nếu bạn xóa bộ nhớ cache của trình duyệt.
              </p>
            </div>
          </div>
        </div>
      </div>
      
      {/* Clear data confirmation dialog */}
      {showClearDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-lg shadow-xl max-w-sm w-full animate-in fade-in zoom-in duration-200">
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-red-100 rounded-full">
                  <AlertCircle className="w-6 h-6 text-red-600" />
                </div>
                <h3 className="font-semibold text-lg">Xác nhận xóa</h3>
              </div>
              
              <p className="text-gray-600 mb-6">
                Bạn có chắc chắn muốn xóa toàn bộ dữ liệu? 
                Tất cả {events.length} lịch trình sẽ bị xóa vĩnh viễn và không thể khôi phục.
              </p>
              
              <div className="flex gap-3">
                <button
                  onClick={() => setShowClearDialog(false)}
                  className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                >
                  Hủy
                </button>
                <button
                  onClick={handleClearAllData}
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
                >
                  Xóa tất cả
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
