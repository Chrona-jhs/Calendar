// src/App.jsx
import { useState, useEffect } from 'react';
import './App.css';
import Dashboard from './dashboard/Dashboard';
import Login from './login/Login';
import Alarm from './alarm/Alarm';
import Darkmode from './darkmode/Darkmode';
import CalendarMenu from './calendar/CalendarMenu';
import { useCalendarManager } from './calendar/useCalendarManager';
import { userAPI } from './api/userApi';

function App() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [notifications, setNotifications] = useState([]);
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [selectedWorkspaceId, setSelectedWorkspaceId] = useState(null);
  const calendarManager = useCalendarManager(user);

  //  다크모드 상태 관리 (기본값: false)
  const [isDarkMode, setIsDarkMode] = useState(false);

  //  다크모드 적용 (body 태그에 클래스 추가/제거)
  useEffect(() => {
    if (isDarkMode) {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
  }, [isDarkMode]);

  // 1. 알림 추가
  const addNotification = (message) => {
    const newNotification = {
      id: Date.now(),
      message: message,
      time: new Date().toLocaleString(),
      isRead: false,
    };
    setNotifications((prev) => [newNotification, ...prev]); 
  };

  // 2. 알림 읽음 처리
  const markAsRead = (id) => {
    setNotifications((prev) => 
      prev.map((noti) => 
        noti.id === id ? { ...noti, isRead: true } : noti
      )
    );
  };

  // 3. 선택 알림 삭제 (배열로 ID 받음)
  const deleteNotifications = (ids) => {
    setNotifications((prev) => prev.filter((noti) => !ids.includes(noti.id)));
  };

  // 4. 전체 삭제
  const clearAllNotifications = () => {
    setNotifications([]);
  };

  useEffect(() => {
    const savedUser = localStorage.getItem('user_data');
    const accessToken = localStorage.getItem('accessToken');

    if (savedUser) {
      const userData = JSON.parse(savedUser);
      // placeholder URL 필터링 (캐시된 이전 데이터 정리)
      if (userData.picture && userData.picture.includes('placeholder.com')) {
        userData.picture = null;
      }
      setUser(userData);
    }

    // 토큰이 있으면 백엔드에서 최신 정보 동기화
    if (accessToken) {
      userAPI.getProfile()
        .then(response => {
          const latestUserData = response.data ?? response;
          const userData = {
            ...latestUserData,
            loginType: savedUser ? JSON.parse(savedUser).loginType : 'site',
            picture: savedUser ? JSON.parse(savedUser).picture : null
          };
          setUser(userData);
          localStorage.setItem('user_data', JSON.stringify(userData));
        })
        .catch(error => {
          console.error('사용자 정보 동기화 실패', error);
          // localStorage 정보 유지 (이미 setUser(userData) 완료)
        });
    }

    setIsLoading(false);
  }, []);

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="app-container">
      <header className="app-header-bar">
        <div className="header-left">
          <CalendarMenu 
            {...calendarManager}
            user={user}
            onShowMemberManagement={(workspaceId) => {
              setSelectedWorkspaceId(workspaceId);
              setShowMemberModal(true);
            }}
          />
        </div>
        <div className="logo-group">
          <div className="logo-icon">📅</div>
          <h1 className="app-title">Chrona-jhs</h1>
        </div>
        <div style={{ flex: 1, display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
          <Login 
            user={user} 
            setUser={setUser} 
            isDarkMode={isDarkMode} 
            setIsDarkMode={setIsDarkMode} 
          />
          {/*  알람 컴포넌트에 함수 전달 */}
          <Alarm 
            notifications={notifications} 
            markAsRead={markAsRead}
            deleteNotifications={deleteNotifications}
            clearAllNotifications={clearAllNotifications}
          />
          <Darkmode isDarkMode={isDarkMode} setIsDarkMode={setIsDarkMode} />
        </div>
      </header>
      {/* 대시보드에 알림 추가 함수 전달 */}
      <Dashboard 
        addNotification={addNotification} 
        activeCalendarId={calendarManager.activeCalendarId}
        showMemberModal={showMemberModal}
        setShowMemberModal={setShowMemberModal}
        selectedWorkspaceId={selectedWorkspaceId}
        user={user}
      />
    </div>
  );
}

export default App;