const CalendarShare = ({
  inviteCode,
  joinCode,
  setJoinCode,
  generateInviteCode,
  copyInviteCode,
  handleEnterKey,
  joinWithCode,
  isActiveSharedCalendar
}) => {
  return (
    <div className="calendar-invite">
      <div className="calendar-section-title">공유 캘린더 초대</div>
      {isActiveSharedCalendar && (
        <>
          <div className="invite-row">
            <button className="invite-btn" onClick={generateInviteCode}>초대 코드 생성</button>
            <button className="invite-btn secondary" onClick={copyInviteCode} disabled={!inviteCode}>복사</button>
          </div>
          {inviteCode && <div className="invite-code">{inviteCode}</div>}
        </>
      )}
      <div className="invite-join">
        <input
          className="invite-input"
          placeholder="초대 코드 입력"
          value={joinCode}
          onChange={(e) => setJoinCode(e.target.value)}
          onKeyDown={(e) => handleEnterKey(e, joinWithCode)}
        />
        <button className="invite-btn" onClick={joinWithCode}>참여</button>
      </div>
    </div>
  );
};

export default CalendarShare;
