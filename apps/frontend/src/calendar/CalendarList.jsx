const CalendarList = ({
  title,
  calendars,
  activeCalendarId,
  editingCalendarId,
  editingCalendarName,
  setEditingCalendarName,
  handleEnterKey,
  saveEditCalendar,
  setEditingCalendarId,
  startEditCalendar,
  deleteCalendar,
  selectCalendar,
  type
}) => {
  return (
    <div className="calendar-section">
      <div className="calendar-section-title">{title}</div>
      <ul className="calendar-list">
        {calendars.map((cal) => (
          <li
            key={cal.id}
            className={`calendar-item ${activeCalendarId === cal.id ? 'active' : ''}`}
          >
            {editingCalendarId === cal.id ? (
              <>
                <input
                  className="calendar-edit-input"
                  value={editingCalendarName}
                  onChange={(e) => setEditingCalendarName(e.target.value)}
                  onKeyDown={(e) => handleEnterKey(e, () => saveEditCalendar(type))}
                />
                <button className="calendar-action" onClick={() => saveEditCalendar(type)}>저장</button>
                <button className="calendar-action" onClick={() => setEditingCalendarId(null)}>취소</button>
              </>
            ) : (
              <>
                <span className="calendar-name" onClick={() => selectCalendar(cal.id)}>{cal.name}</span>
                <button className="calendar-action" onClick={() => startEditCalendar(cal)}>이름 변경</button>
                <button className="calendar-action danger" onClick={() => deleteCalendar(type, cal.id)}>삭제</button>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default CalendarList;
