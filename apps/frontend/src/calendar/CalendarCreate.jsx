const CalendarCreate = ({
  newCalendarType,
  setNewCalendarType,
  newCalendarName,
  setNewCalendarName,
  newCalendarDescription,
  setNewCalendarDescription,
  handleEnterKey,
  handleCreateCalendar
}) => {
  return (
    <div className="calendar-create">
      <div className="calendar-section-title">새 캘린더 생성</div>
      <div className="calendar-type-select">
        <label>
          <input
            type="radio"
            name="calendarType"
            value="personal"
            checked={newCalendarType === 'personal'}
            onChange={() => setNewCalendarType('personal')}
          />
          개인
        </label>
        <label>
          <input
            type="radio"
            name="calendarType"
            value="shared"
            checked={newCalendarType === 'shared'}
            onChange={() => setNewCalendarType('shared')}
          />
          공유
        </label>
      </div>
      <div className="calendar-create-row">
        <input
          className="calendar-create-input"
          placeholder="캘린더 이름"
          value={newCalendarName}
          onChange={(e) => setNewCalendarName(e.target.value)}
          onKeyDown={(e) => handleEnterKey(e, handleCreateCalendar)}
        />
      </div>
      <div className="calendar-create-row" style={{ marginTop: '8px' }}>
        <textarea
          className="calendar-create-input"
          placeholder="캘린더 설명 (선택사항)"
          value={newCalendarDescription}
          onChange={(e) => setNewCalendarDescription(e.target.value)}
          rows={2}
          style={{
            resize: 'vertical',
            minHeight: '50px',
            fontFamily: 'inherit'
          }}
        />
      </div>
      <button
        className="calendar-create-btn"
        onClick={handleCreateCalendar}
        style={{ marginTop: '8px', width: '100%' }}
      >
        생성
      </button>
    </div>
  );
};

export default CalendarCreate;
