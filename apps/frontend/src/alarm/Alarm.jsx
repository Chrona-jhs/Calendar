// src/Alarm.jsx
import { useState, useEffect, useRef } from 'react';
import './Alarm.css';

const Alarm = ({ 
  notifications = [], // 기본값 빈 배열 설정 (에러 방지)
  markAsRead, 
  deleteNotifications, 
  clearAllNotifications 
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // 선택 모드 상태 & 선택된 ID 목록
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);

  // 안 읽은 알림 수 (notifications가 배열인지 확인)
  const unreadCount = Array.isArray(notifications) 
    ? notifications.filter((n) => !n.isRead).length 
    : 0;

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
        setIsSelectionMode(false);
        setSelectedIds([]);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // 알림 항목 클릭 핸들러
  const handleItemClick = (id) => {
    if (isSelectionMode) {
      setSelectedIds((prev) => 
        prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
      );
    } else {
      if (markAsRead) markAsRead(id);
    }
  };

  // 선택 삭제 실행
  const handleDeleteSelected = () => {
    if (selectedIds.length === 0) return;
    if (window.confirm(`${selectedIds.length}개의 알림을 삭제하시겠습니까?`)) {
      if (deleteNotifications) deleteNotifications(selectedIds);
      setIsSelectionMode(false);
      setSelectedIds([]);
    }
  };

  // 전체 삭제
  const handleClearAll = () => {
    if (window.confirm('모든 알림을 삭제하시겠습니까?')) {
      if (clearAllNotifications) clearAllNotifications();
    }
  };

  return (
    <div className="alarm-container" ref={dropdownRef}>
      <div className="bell-wrapper" onClick={() => setIsOpen(!isOpen)}>
        <span className="bell-icon">🔔</span>
        {unreadCount > 0 && <span className="alarm-badge">{unreadCount}</span>}
      </div>

      {isOpen && (
        <div className="alarm-dropdown">
          {/* 헤더 영역 */}
          <div className="alarm-header">
            {isSelectionMode ? (
              <div className="header-row selection-mode">
                <span className="selection-count">{selectedIds.length}개 선택됨</span>
                <div className="header-btn-group">
                  <button className="text-btn cancel" onClick={() => { setIsSelectionMode(false); setSelectedIds([]); }}>취소</button>
                  <button className="text-btn delete" onClick={handleDeleteSelected}>삭제</button>
                </div>
              </div>
            ) : (
              <div className="header-row">
                <span>알림 ({Array.isArray(notifications) ? notifications.length : 0})</span>
                {Array.isArray(notifications) && notifications.length > 0 && (
                  <div className="header-btn-group">
                    <button className="text-btn" onClick={() => setIsSelectionMode(true)}>선택 삭제</button>
                    <span className="divider">|</span>
                    <button className="text-btn" onClick={handleClearAll}>전체 삭제</button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 리스트 영역 */}
          <div className="alarm-list">
            {!Array.isArray(notifications) || notifications.length === 0 ? (
              <div className="empty-alarm">새로운 알림 및 메모가 없습니다.</div>
            ) : (
              notifications.map((noti) => (
                <div 
                  key={noti.id} 
                  className={`alarm-item ${noti.isRead ? 'read' : ''} ${isSelectionMode ? 'selection-item' : ''}`}
                  onClick={() => handleItemClick(noti.id)}
                >
                  {/* 선택 모드일 때 체크박스 */}
                  {isSelectionMode && (
                    <div className={`custom-checkbox ${selectedIds.includes(noti.id) ? 'checked' : ''}`}>
                      {selectedIds.includes(noti.id) && '✔'}
                    </div>
                  )}
                  
                  <div className="alarm-content-wrapper">
                    <div className="alarm-text-row">
                      <span className="alarm-text">{noti.message}</span>
                      {/* 일반 모드이고 안 읽었을 때만 빨간 점 */}
                      {!isSelectionMode && !noti.isRead && <span className="new-dot"></span>}
                    </div>
                    <span className="alarm-date">{noti.time}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Alarm;