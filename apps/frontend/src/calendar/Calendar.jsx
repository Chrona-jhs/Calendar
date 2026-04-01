// src/Calendar.jsx
import './Calendar.css';

const Calendar = ({
  holidays = [],
  viewMode,
  setViewMode,
  currentDate,
  year,
  month,
  daysInMonth,
  firstDayOfWeek,
  events,
  dailyMemos,
  selectedDate,
  todayStr,
  handlePrevClick,
  handleNextClick,
  handleMonthSelect,
  handleDateClick,
  handleMemoIconClick,
  handleEventClick
}) => {

  const generateDates = () => {
    const dates = [];
    for (let i = 0; i < firstDayOfWeek; i++) dates.push(<div key={`empty-${i}`} className="date-cell empty"></div>);
    for (let i = 1; i <= daysInMonth; i++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
      
      //  현재 날짜가 공휴일 목록에 있는지 확인(외부API)
      const holidayInfo = holidays.find(h => h.date === dateStr);
      const isHoliday = !!holidayInfo;
      const dayEvents = events.filter(e => {
          const startDate = e.start.split('T')[0];
          const endDate = e.end.split('T')[0];
          return dateStr >= startDate && dateStr <= endDate;
      });

      const isSelected = selectedDate === dateStr;
      const isToday = dateStr === todayStr;
      const dayOfWeek = new Date(year, month, i).getDay();
      const colorClass = (dayOfWeek === 0 || isHoliday) ? 'text-red' : dayOfWeek === 6 ? 'text-blue' : '';
      const memosOnDate = Array.isArray(dailyMemos[dateStr]) ? dailyMemos[dateStr] : [];

      dates.push(
        <div 
          key={i} 
          className={`date-cell ${isSelected ? 'selected' : ''} ${isToday ? 'today' : ''}`} 
          onClick={(e) => handleDateClick(e, i)}
        >
          <div className="memo-wrapper">
              {memosOnDate.map((memo) => (
                  <div key={memo.id} className="tiny-memo" title={memo.text} onClick={(e) => handleMemoIconClick(e, memo, dateStr)}></div>
              ))}
          </div>
          <div className="date-header">
              <span className={`day-number ${colorClass}`}>{i}</span>
              {isHoliday && <span className="holiday-label">{holidayInfo.name}</span>}
          </div>
          {dayEvents.map((ev) => (
            <div key={ev.id} className="event-bar" style={{ backgroundColor: ev.color }} onClick={(e) => handleEventClick(e, ev)}></div>
          ))}
        </div>
      );
    }
    return dates;
  };

  const generateYearView = () => {
    const months = [];
    const realToday = new Date();

    for (let m = 0; m < 12; m++) {
        const firstDay = new Date(year, m, 1).getDay();
        const lastDate = new Date(year, m + 1, 0).getDate();
        
        const days = [];
        for (let k = 0; k < firstDay; k++) {
            days.push(<div key={`empty-${m}-${k}`} className="mini-day empty"></div>);
        }
        for (let d = 1; d <= lastDate; d++) {
            const dateStr = `${year}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
            const isHolidayInYear = holidays.some(h => h.date === dateStr);
            const dayOfWeek = new Date(year, m, d).getDay();
            let color = 'inherit';
            if (dayOfWeek === 0 || isHolidayInYear) color = '#ff4d4f'; 
            else if (dayOfWeek === 6) color = '#1890ff';

            const isToday = year === realToday.getFullYear() && m === realToday.getMonth() && d === realToday.getDate();

            days.push(
              <div 
                  key={`day-${m}-${d}`} 
                  className={`mini-day ${isToday ? 'today' : ''}`} 
                  style={{ color: color }} 
              >
                  {d}
              </div>
          );
        }

        const isThisMonth = year === realToday.getFullYear() && m === realToday.getMonth();

        months.push(
            <div key={m} className="mini-calendar-card" onClick={() => handleMonthSelect(m)}>
                <div className={`mini-month-title ${isThisMonth ? 'this-month' : ''}`}>
                    {m + 1}월
                </div>
                <div className="mini-grid">
                    {days}
                </div>
            </div>
        );
    }
    return months;
  };

  return (
    <div className="calendar-area">
      <div className="calendar-header">
          <button onClick={handlePrevClick}>◀</button>
          <div 
              className="calendar-title" 
              onClick={() => setViewMode(viewMode === 'MONTH' ? 'YEAR' : 'MONTH')}
          >
              <h2>
                  {year}년 
                  {viewMode === 'MONTH' && ` ${month + 1}월`}
              </h2>
          </div>
          <button onClick={handleNextClick}>▶</button>
      </div>

      {viewMode === 'MONTH' ? (
          <>
              <div className="days-grid">
                <div className="text-red">일</div><div>월</div><div>화</div><div>수</div><div>목</div><div>금</div><div className="text-blue">토</div>
              </div>
              <div className="dates-grid">{generateDates()}</div>
          </>
      ) : (
          <div className="year-view-container">
              {generateYearView()}
          </div>
      )}
    </div>
  );
};

export default Calendar;