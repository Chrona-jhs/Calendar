import './CalendarMenu.css';
import CalendarList from './CalendarList';
import CalendarCreate from './CalendarCreate';
import CalendarShare from './CalendarShare';
import { useState } from 'react';

const CalendarMenu = ({
  calendarMenuRef,
  isCalendarMenuOpen,
  setIsCalendarMenuOpen,
  calendars,
  activeCalendarId,
  newCalendarName,
  setNewCalendarName,
  newCalendarType,
  setNewCalendarType,
  newCalendarDescription,
  setNewCalendarDescription,
  editingCalendarId,
  editingCalendarName,
  setEditingCalendarName,
  inviteCode,
  joinCode,
  setJoinCode,
  handleEnterKey,
  handleCreateCalendar,
  startEditCalendar,
  saveEditCalendar,
  deleteCalendar,
  selectCalendar,
  getActiveCalendarName,
  isActiveSharedCalendar,
  generateInviteCode,
  copyInviteCode,
  joinWithCode,
  setEditingCalendarId,
  onShowMemberManagement,
  user
}) => {
  const [showMemberBtn, setShowMemberBtn] = useState(false);
  return (
    <div ref={calendarMenuRef}>
      {/* 노션 스타일로 만든 햄버거 모양 목록 버튼 */}
      <button
        className="menu-btn"
        aria-label="캘린더 관리 열기"
        onClick={() => setIsCalendarMenuOpen((prev) => !prev)}
      >
        <span className="menu-icon" aria-hidden="true"></span>
      </button>

      {/* 현재 선택된 캘린더 표시 */}
      <span className="active-calendar-pill">{getActiveCalendarName()}</span>

      {/* 캘린더 관리 패널 */}
      {isCalendarMenuOpen && (
        <div className="calendar-menu">
          <div className="calendar-menu-title">캘린더 관리</div>

          <CalendarList
            title="개인 캘린더"
            calendars={calendars.personal}
            activeCalendarId={activeCalendarId}
            editingCalendarId={editingCalendarId}
            editingCalendarName={editingCalendarName}
            setEditingCalendarName={setEditingCalendarName}
            handleEnterKey={handleEnterKey}
            saveEditCalendar={saveEditCalendar}
            setEditingCalendarId={setEditingCalendarId}
            startEditCalendar={startEditCalendar}
            deleteCalendar={deleteCalendar}
            selectCalendar={selectCalendar}
            type="personal"
          />

          <CalendarList
            title="공유 캘린더"
            calendars={calendars.shared}
            activeCalendarId={activeCalendarId}
            editingCalendarId={editingCalendarId}
            editingCalendarName={editingCalendarName}
            setEditingCalendarName={setEditingCalendarName}
            handleEnterKey={handleEnterKey}
            saveEditCalendar={saveEditCalendar}
            setEditingCalendarId={setEditingCalendarId}
            startEditCalendar={startEditCalendar}
            deleteCalendar={deleteCalendar}
            selectCalendar={selectCalendar}
            type="shared"
          />

          <CalendarCreate
            newCalendarType={newCalendarType}
            setNewCalendarType={setNewCalendarType}
            newCalendarName={newCalendarName}
            setNewCalendarName={setNewCalendarName}
            newCalendarDescription={newCalendarDescription}
            setNewCalendarDescription={setNewCalendarDescription}
            handleEnterKey={handleEnterKey}
            handleCreateCalendar={handleCreateCalendar}
          />

          <CalendarShare
            inviteCode={inviteCode}
            joinCode={joinCode}
            setJoinCode={setJoinCode}
            generateInviteCode={generateInviteCode}
            copyInviteCode={copyInviteCode}
            handleEnterKey={handleEnterKey}
            joinWithCode={joinWithCode}
            isActiveSharedCalendar={isActiveSharedCalendar()}
          />

          {/* 워크스페이스 멤버 관리 */}
          <div className="calendar-menu-section member-management-section">
            <button
              className="member-management-btn"
              onClick={() => onShowMemberManagement?.(activeCalendarId)}
              disabled={!activeCalendarId}
              title={activeCalendarId ? "워크스페이스 멤버 관리" : "캘린더를 선택하세요"}
            >
              👥 멤버 관리
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CalendarMenu;
