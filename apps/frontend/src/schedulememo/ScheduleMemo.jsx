// src/ScheduleMemo.jsx
import './ScheduleMemo.css';

const ScheduleMemo = ({
    rightPanelView,
    setRightPanelView,
    activeMode,
    setActiveMode,
    selectedDate,
    events,
    dailyMemos,
    formData,
    setFormData,
    memoInput,
    setMemoInput,
    newMemoInput,
    setNewMemoInput,
    isAddingNewMemo,
    setIsAddingNewMemo,
    editingMemoId,
    setEditingMemoId,
    editingMemoText,
    setEditingMemoText,
    selectedMemoId,
    
    // 부모 props
    openDropdown,      
    setOpenDropdown,   
    
    // Handlers
    handleClosePanel,
    handleSaveEvent,
    handleDeleteEvent,
    handleEditClick,
    handleUpdateEvent,
    handleAddMemoClick,
    handleSaveNewMemo,
    handleSaveMemo,
    handleDeleteMemo,
    handleInlineMemoSave,
    handleInlineMemoDelete,
    handleInlineMemoCancel,
    handleEventClick,
    setSelectedEventId
}) => {

  // 날짜/시간 데이터 파싱 함수
  const getDateTime = (type) => {
      const val = formData[type];
      if (!val || !val.includes('T')) {
          return { date: selectedDate, hour: '09', minute: '00' };
      }
      const [date, time] = val.split('T');
      const [hour, minute] = time.split(':');
      return { date, hour, minute };
  };

  // 날짜/시간 변경 함수
  const updateDateTime = (type, field, newValue) => {
      const { date, hour, minute } = getDateTime(type);
      let newDate = date;
      let newHour = hour;
      let newMinute = minute;

      if (field === 'date') newDate = newValue;
      if (field === 'hour') newHour = newValue;
      if (field === 'minute') newMinute = newValue;

      const result = `${newDate}T${newHour}:${newMinute}`;
      
      setFormData(prev => ({
          ...prev,
          [type]: result
      }));

      if (field !== 'date') {
          setOpenDropdown(null);
      }
  };

  const alarmOptions = [5, 10, 15, 30, 60, 120, 1440];
  const formatAlarmLabel = (min) => {
      if (min === 1440) return '1일 전';
      if (min === 120) return '2시간 전';
      if (min === 60) return '1시간 전';
      return `${min}분 전`;
  };

  const getAlarmCountdownLabel = (event) => {
      if (!event?.alarmOn) return null;
      const eventTime = new Date(event.start);
      const alertTime = new Date(eventTime.getTime() - (event.alarmMinutes || 0) * 60000);
      const diffMinutes = Math.floor((alertTime.getTime() - Date.now()) / 60000);
      if (diffMinutes <= 0) return null;
      const hours = String(Math.floor(diffMinutes / 60)).padStart(2, '0');
      const minutes = String(diffMinutes % 60).padStart(2, '0');
      return `🔔 ${hours}시 ${minutes}분 후 알림`;
  };

  return (
    <div className="right-panel">
        {rightPanelView === 'SELECT' && (
            <div className="select-mode-container fade-in">
                <div className="panel-sticky-header">
                    <h3 className="panel-date-label">{selectedDate}</h3>
                </div>
                
                <div className="panel-scroll-area">
                    {/* 일정 섹션 */}
                    <div className="section-wrapper">
                        <h4 className="section-header">
                            <div className="section-title-group">
                                <span className="header-icon">📋</span> 
                                <span>오늘의 일정</span>
                                <span className="count-badge blue">
                                    {events.filter(e => {
                                        const startDate = e.start.split('T')[0];
                                        const endDate = e.end.split('T')[0];
                                        return selectedDate >= startDate && selectedDate <= endDate;
                                    }).length}
                                </span>
                            </div>
                            <button className="circle-add-btn blue" onClick={() => { setRightPanelView('EVENT'); setActiveMode('CREATE'); }}>+</button>
                        </h4>
                        
                        <div style={{ marginTop: '15px' }}>
                            {events
                            .filter(e => {
                                const startDate = e.start.split('T')[0];
                                const endDate = e.end.split('T')[0];
                                return selectedDate >= startDate && selectedDate <= endDate;
                            })
                            .sort((a, b) => {
                                if (a.allDay && !b.allDay) return -1;
                                if (!a.allDay && b.allDay) return 1;
                                return a.start.localeCompare(b.start);
                            })
                            .map((event) => (
                                <div key={event.id} className="event-item-card" style={{"--event-color": event.color}} onClick={(e) => handleEventClick(e, event)}>
                                    <div className="event-item-header">
                                        <div className="event-item-title">{event.title}</div>
                                        <div className="event-color-dot" style={{ backgroundColor: event.color }}></div>
                                    </div>
                                    <div className="event-time-info">
                                        {event.allDay ? <span>🕐 종일</span> : <span>🕐 {event.start.split('T')[1]} - {event.end.split('T')[1]}</span>}
                                    </div>
                                    {/*  알림 설정된 경우 아이콘 표시 */}
                                    {getAlarmCountdownLabel(event) && (
                                        <div style={{fontSize: '11px', color: '#ff6b6b', marginTop: '4px'}}>
                                            {getAlarmCountdownLabel(event)}
                                        </div>
                                    )}
                                    {event.memo && (<div className="event-preview-memo">{event.memo}</div>)}
                                </div>
                            ))}
                        </div>
                    </div>
                    
                    {/* 빈 상태 */}
                    {events.filter(e => {
                        const startDate = e.start.split('T')[0];
                        const endDate = e.end.split('T')[0];
                        return selectedDate >= startDate && selectedDate <= endDate;
                    }).length === 0 && (
                        <div className="empty-state-box">
                            <div className="empty-icon">📅</div>
                            <div className="empty-text">등록된 일정이 없습니다</div>
                        </div>
                    )}
                    
                    {/* 메모 섹션 */}
                    <div className="section-wrapper">
                        <h4 className="section-header">
                            <div className="section-title-group">
                                <span className="header-icon">📝</span>
                                <span>메모</span>
                                <span className="count-badge orange">
                                    {Array.isArray(dailyMemos[selectedDate]) ? dailyMemos[selectedDate].length : 0}
                                </span>
                            </div>
                            <button className="circle-add-btn orange" onClick={handleAddMemoClick}>+</button>
                        </h4>

                        <div style={{ marginTop: '15px' }}>
                            {Array.isArray(dailyMemos[selectedDate]) && dailyMemos[selectedDate].map((memo) => (
                                <div key={memo.id} className="memo-item-card" style={{
                                    borderLeft: `3px solid ${
                                        memo.priorityColor === 'RED' ? '#ff6b6b' :
                                        memo.priorityColor === 'GREEN' ? '#6bcb77' : '#ffd93d'
                                    }`
                                }}>
                                    {editingMemoId === memo.id ? (
                                        <div className="memo-inline-wrapper">
                                            <input type="text" className="memo-inline-input" value={editingMemoText} onChange={(e) => setEditingMemoText(e.target.value)} autoFocus onBlur={() => handleInlineMemoSave(memo.id)} onKeyDown={(e) => { if (e.key === 'Enter') handleInlineMemoSave(memo.id); if (e.key === 'Escape') handleInlineMemoCancel(); }} />
                                            <button className="trash-icon-btn" onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); handleInlineMemoDelete(memo.id); }}>🗑️</button>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="memo-text-view" onClick={(e) => { e.stopPropagation(); setEditingMemoId(memo.id); setEditingMemoText(memo.text); }}>{memo.text}</div>
                                            <button className="trash-icon-btn" onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); handleInlineMemoDelete(memo.id); }}>🗑️</button>
                                        </>
                                    )}
                                </div>
                            ))}
                        </div>

                        {(!Array.isArray(dailyMemos[selectedDate]) || dailyMemos[selectedDate].length === 0) && !isAddingNewMemo && (
                            <div className="empty-state-box">
                                <div className="empty-icon">📝</div>
                                <div className="empty-text">등록된 메모가 없습니다</div>
                            </div>
                        )}
                    
                        {isAddingNewMemo && (
                            <div className="new-memo-wrapper">
                                <div className="new-memo-box">
                                    <input type="text" className="new-memo-input" value={newMemoInput} onChange={(e) => setNewMemoInput(e.target.value)} placeholder="새 메모를 입력하세요..." autoFocus onBlur={() => { setTimeout(() => { setIsAddingNewMemo(false); setNewMemoInput(""); }, 150); }} onKeyDown={(e) => { if (e.key === 'Enter') handleSaveNewMemo(); if (e.key === 'Escape') setIsAddingNewMemo(false); }} />
                                </div>
                                <div className="btn-row-end">
                                    <button className="small-btn cancel" onMouseDown={(e) => { e.preventDefault(); setIsAddingNewMemo(false); }}>취소</button>
                                    <button className="small-btn save" onMouseDown={(e) => { e.preventDefault(); handleSaveNewMemo(); }}>저장</button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        )}

        {rightPanelView === 'EVENT' && (
            <div className="panel-content slide-up">
                <div className="panel-top-bar">
                    <button className="back-btn" onClick={handleClosePanel}>← 뒤로</button>
                    <span className="panel-center-title">{activeMode === 'VIEW' ? '일정 상세' : '📅 새로운 일정'}</span>
                    <div style={{width:'50px'}}></div>
                </div>

                <div className="panel-scroll-area">
                    {activeMode === 'VIEW' ? (
                        <div className="view-mode-content">
                            <div className="view-mode-header">
                                <div className="view-color-strip" style={{ backgroundColor: formData.color }}></div>
                                <h2 className="view-title">{formData.title}</h2>
                            </div>
                            <div className="view-field"><div className="view-info-label">일시</div><div className="view-info-content">🕐 {formData.allDay ? `${formData.start.split('T')[0]} (종일)` : `${formData.start.replace('T', ' ')} ~ ${formData.end.split('T')[1]}`}</div></div>
                            
                            {formData.alarmOn && (
                                <div className="view-field">
                                    <div className="view-info-label">알림</div>
                                    <div className="view-info-content">
                                        🔔 {formatAlarmLabel(formData.alarmMinutes)}
                                        {formData.alarmRepeatType && formData.alarmRepeatType !== 'NONE' &&
                                            ` (${formData.alarmRepeatType === 'DAILY' ? '매일' : '매주'})`}
                                    </div>
                                </div>
                            )}

                            {formData.memo && (<div className="view-field"><div className="view-info-label">상세 내용</div><div className="view-memo-box">{formData.memo}</div></div>)}
                            <div className="action-btn-group">
                                <button className="action-btn edit" onClick={handleEditClick} style={{background: formData.color || '#60a5fa'}}>수정</button>
                                                                <button
                                                                    className="action-btn delete"
                                                                    onClick={handleDeleteEvent}
                                                                    style={{
                                                                        color: formData.color || '#60a5fa',
                                                                        borderColor: formData.color || '#60a5fa',
                                                                        backgroundColor: '#fff'
                                                                    }}
                                                                >
                                                                    삭제
                                                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="event-form-wrapper">
                            <div className="form-input-wrapper">
                                <input type="text" className="form-input-title" value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} placeholder="일정 제목을 입력하세요" autoFocus />
                            </div>
                            
                            <div className="form-switch-row tight-bottom">
                                <span style={{ fontSize: '13px', color: '#333', fontWeight: '500' }}>🕒 하루 종일</span>
                                <label className="switch" style={{ margin: 0 }}>
                                    <input type="checkbox" checked={formData.allDay} onChange={(e) => {
                                        setFormData({
                                            ...formData,
                                            allDay: e.target.checked,
                                            // 하루 종일로 설정하면 1일 전 알람, 해제하면 30분 전
                                            alarmMinutes: e.target.checked ? 1440 : 30
                                        });
                                    }} />
                                    <span className="slider round"></span>
                                </label>
                            </div>

                            <div className="form-switch-row tight-top">
                                <div style={{display:'flex', alignItems:'center', gap:'4px'}}>
                                    <span style={{ fontSize: '13px', color: '#333', fontWeight: '500' }}>🔔 알림 설정</span>
                                    {formData.alarmOn === true && (
                                        <>
                                            <div className="custom-dropdown" style={{zIndex: openDropdown === 'alarm' ? 1000 : 100, marginLeft: '12px'}}>
                                                <div
                                                    className="dropdown-trigger"
                                                    style={{padding:'2px 6px', minWidth:'90px'}}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setOpenDropdown(openDropdown === 'alarm' ? null : 'alarm');
                                                    }}
                                                >
                                                    {formatAlarmLabel(formData.alarmMinutes ?? 30)}
                                                </div>
                                                <div
                                                    className="dropdown-menu"
                                                    style={{display: openDropdown === 'alarm' ? 'block' : 'none'}}
                                                >
                                                    {alarmOptions.map((min) => (
                                                        <div
                                                            key={min}
                                                            className={`dropdown-item ${formData.alarmMinutes === min ? 'selected' : ''}`}
                                                            onMouseDown={(e) => {
                                                                e.preventDefault();
                                                                e.stopPropagation();
                                                                setFormData({ ...formData, alarmMinutes: min });
                                                                setOpenDropdown(null);
                                                            }}
                                                        >
                                                            {formatAlarmLabel(min)}
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>

                                            {/* 반복 설정 드롭다운 */}
                                            <div className="custom-dropdown" style={{zIndex: openDropdown === 'repeatType' ? 1000 : 100, marginLeft: '8px'}}>
                                                <div
                                                    className="dropdown-trigger"
                                                    style={{padding:'2px 6px', minWidth:'80px'}}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setOpenDropdown(openDropdown === 'repeatType' ? null : 'repeatType');
                                                    }}
                                                >
                                                    {formData.alarmRepeatType === 'NONE' ? '반복 안함' :
                                                     formData.alarmRepeatType === 'DAILY' ? '매일' : '매주'}
                                                </div>
                                                <div
                                                    className="dropdown-menu"
                                                    style={{display: openDropdown === 'repeatType' ? 'block' : 'none'}}
                                                >
                                                    {['NONE', 'DAILY', 'WEEKLY'].map((type) => (
                                                        <div
                                                            key={type}
                                                            className={`dropdown-item ${formData.alarmRepeatType === type ? 'selected' : ''}`}
                                                            onMouseDown={(e) => {
                                                                e.preventDefault();
                                                                e.stopPropagation();
                                                                setFormData({ ...formData, alarmRepeatType: type });
                                                                setOpenDropdown(null);
                                                            }}
                                                        >
                                                            {type === 'NONE' ? '반복 안함' : type === 'DAILY' ? '매일' : '매주'}
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </>
                                    )}
                                </div>
                                <label className="switch" style={{ margin: 0 }}>
                                    <input
                                        type="checkbox"
                                        checked={formData.alarmOn === true}
                                        onChange={(e) => {
                                            setFormData({
                                                ...formData,
                                                alarmOn: e.target.checked,
                                                alarmMinutes: e.target.checked ? (formData.alarmMinutes ?? 30) : (formData.alarmMinutes ?? 30)
                                            });
                                        }}
                                    />
                                    <span className="slider round"></span>
                                </label>
                            </div>

                            <div className="form-date-section">
                                <div className="field-label">📅 일정 기간</div>
                                {formData.allDay ? (
                                    <div className="date-row">
                                        <div className="date-block">
                                            <label className="field-label" style={{ fontSize: '11px', marginBottom: '4px' }}>시작</label>
                                            <input type="date" className="form-date-input" value={formData.start.split('T')[0]} onChange={(e) => updateDateTime('start', 'date', e.target.value)} />
                                        </div>
                                        <div className="date-block">
                                            <label className="field-label" style={{ fontSize: '11px', marginBottom: '4px' }}>종료</label>
                                            <input type="date" className="form-date-input" value={formData.end.split('T')[0]} onChange={(e) => updateDateTime('end', 'date', e.target.value)} />
                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        <div style={{ marginBottom: '8px' }}>
                                            <label className="field-label" style={{ fontSize: '11px', marginBottom: '4px' }}>시작</label>
                                            <div className="time-row">
                                                <input
                                                    type="date"
                                                    className="form-date-input"
                                                    style={{ flex: 1 }}
                                                    value={getDateTime('start').date}
                                                    onChange={(e) => updateDateTime('start', 'date', e.target.value)}
                                                />
                                                <div className="custom-dropdown" style={{zIndex: openDropdown === 'startHour' ? 1000 : 100}}>
                                                    <div
                                                        className="dropdown-trigger"
                                                        onClick={() =>
                                                            setOpenDropdown(openDropdown === 'startHour' ? null : 'startHour')
                                                        }
                                                    >
                                                        {getDateTime('start').hour}시
                                                    </div>
                                                    <div
                                                        className="dropdown-menu"
                                                        style={{ display: openDropdown === 'startHour' ? 'block' : 'none' }}
                                                    >
                                                        {Array.from({ length: 24 }, (_, i) => {
                                                            const h = String(i).padStart(2, '0');
                                                            return (
                                                                <div
                                                                    key={i}
                                                                    className={`dropdown-item ${
                                                                        getDateTime('start').hour === h ? 'selected' : ''
                                                                    }`}
                                                                    onMouseDown={(e) => {
                                                                        e.preventDefault();
                                                                        updateDateTime('start', 'hour', h);
                                                                        setOpenDropdown(null);
                                                                    }}
                                                                >
                                                                    {h}시
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                </div>
                                                <div className="custom-dropdown" style={{zIndex: openDropdown === 'startMin' ? 1000 : 100}}>
                                                    <div
                                                        className="dropdown-trigger"
                                                        onClick={() =>
                                                            setOpenDropdown(openDropdown === 'startMin' ? null : 'startMin')
                                                        }
                                                    >
                                                        {getDateTime('start').minute}분
                                                    </div>
                                                    <div
                                                        className="dropdown-menu"
                                                        style={{ display: openDropdown === 'startMin' ? 'block' : 'none' }}
                                                    >
                                                        {Array.from({ length: 12 }, (_, i) => i * 5).map((m) => {
                                                            const min = String(m).padStart(2, '0');
                                                            return (
                                                                <div
                                                                    key={m}
                                                                    className={`dropdown-item ${
                                                                        getDateTime('start').minute === min ? 'selected' : ''
                                                                    }`}
                                                                    onMouseDown={(e) => {
                                                                        e.preventDefault();
                                                                        updateDateTime('start', 'minute', min);
                                                                        setOpenDropdown(null);
                                                                    }}
                                                                >
                                                                    {min}분
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <div>
                                            <label className="field-label" style={{ fontSize: '11px', marginBottom: '4px' }}>
                                                종료
                                            </label>
                                            <div className="time-row">
                                                <input
                                                    type="date"
                                                    className="form-date-input"
                                                    style={{ flex: 1 }}
                                                    value={getDateTime('end').date}
                                                    onChange={(e) => updateDateTime('end', 'date', e.target.value)}
                                                />
                                                <div className="custom-dropdown" style={{zIndex: openDropdown === 'endHour' ? 1000 : 100}}>
                                                    <div
                                                        className="dropdown-trigger"
                                                        onClick={() =>
                                                            setOpenDropdown(openDropdown === 'endHour' ? null : 'endHour')
                                                        }
                                                    >
                                                        {getDateTime('end').hour}시
                                                    </div>
                                                    <div
                                                        className="dropdown-menu"
                                                        style={{ display: openDropdown === 'endHour' ? 'block' : 'none' }}
                                                    >
                                                        {Array.from({ length: 24 }, (_, i) => {
                                                            const h = String(i).padStart(2, '0');
                                                            return (
                                                                <div
                                                                    key={i}
                                                                    className={`dropdown-item ${
                                                                        getDateTime('end').hour === h ? 'selected' : ''
                                                                    }`}
                                                                    onMouseDown={(e) => {
                                                                        e.preventDefault();
                                                                        updateDateTime('end', 'hour', h);
                                                                        setOpenDropdown(null);
                                                                    }}
                                                                >
                                                                    {h}시
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                </div>
                                                <div className="custom-dropdown" style={{zIndex: openDropdown === 'endMin' ? 1000 : 100}}>
                                                    <div
                                                        className="dropdown-trigger"
                                                        onClick={() =>
                                                            setOpenDropdown(openDropdown === 'endMin' ? null : 'endMin')
                                                        }
                                                    >
                                                        {getDateTime('end').minute}분
                                                    </div>
                                                    <div
                                                        className="dropdown-menu"
                                                        style={{ display: openDropdown === 'endMin' ? 'block' : 'none' }}
                                                    >
                                                        {Array.from({ length: 12 }, (_, i) => i * 5).map((m) => {
                                                            const min = String(m).padStart(2, '0');
                                                            return (
                                                                <div
                                                                    key={m}
                                                                    className={`dropdown-item ${
                                                                        getDateTime('end').minute === min ? 'selected' : ''
                                                                    }`}
                                                                    onMouseDown={(e) => {
                                                                        e.preventDefault();
                                                                        updateDateTime('end', 'minute', min);
                                                                        setOpenDropdown(null);
                                                                    }}
                                                                >
                                                                    {min}분
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </>
                                )}
                            </div>

                            <div className="color-picker-row">
                                <div className="field-label">🎨 색상</div>
                                <div style={{ display: 'flex', gap: '10px' }}>
                                    {['#FF6B6B', '#6BCB77', '#4D96FF', '#FDCB6E', '#A29BFE'].map(color => (
                                        <div key={color} className={`color-circle ${formData.color === color ? 'active' : ''}`} onClick={() => setFormData({...formData, color})} style={{ backgroundColor: color }} />
                                    ))}
                                </div>
                            </div>
                            
                            <div style={{ marginBottom: '10px' }}>
                                <div className="field-label">📝 상세 내용</div>
                                <textarea className="form-textarea" placeholder="상세 내용을 입력하세요 (선택사항)" value={formData.memo} onChange={(e) => setFormData({...formData, memo: e.target.value})} onInput={(e) => { e.target.style.height = 'auto'; e.target.style.height = e.target.scrollHeight + 'px'; }} />
                            </div>
                            
                            <button className="action-btn save" onClick={activeMode === 'EDIT' ? handleUpdateEvent : handleSaveEvent}>{activeMode === 'EDIT' ? '완료' : '저장'}</button>
                        </div>
                    )}
                </div>
            </div>
        )}

        {rightPanelView === 'MEMO' && (
            <div className="panel-content slide-up">
                <div className="panel-top-bar">
                    <button className="back-btn" onClick={handleClosePanel}>← 뒤로</button>
                    <span className="panel-center-title">{selectedMemoId ? '📝 메모 수정' : '📝 새 메모'}</span>
                    <div style={{width:'50px'}}></div>
                </div>
                
                <div className="memo-full-height">
                    <div className="memo-header-group"><span className="memo-date-badge">{selectedDate}</span></div>

                    {/* 우선순위 선택 */}
                    <div style={{ marginTop: '12px', marginBottom: '12px' }}>
                        <div className="field-label" style={{ fontSize: '12px', marginBottom: '6px' }}>우선순위</div>
                        <div style={{ display: 'flex', gap: '8px' }}>
                            {[
                                { color: 'RED', label: '높음', bg: '#ff6b6b' },
                                { color: 'YELLOW', label: '보통', bg: '#ffd93d' },
                                { color: 'GREEN', label: '낮음', bg: '#6bcb77' }
                            ].map(({ color, label, bg }) => (
                                <button
                                    key={color}
                                    onClick={() => setFormData({ ...formData, memoPriorityColor: color })}
                                    style={{
                                        flex: 1,
                                        backgroundColor: formData.memoPriorityColor === color ? bg : '#fff',
                                        color: formData.memoPriorityColor === color ? '#fff' : '#666',
                                        border: `2px solid ${bg}`,
                                        padding: '8px 12px',
                                        borderRadius: '6px',
                                        cursor: 'pointer',
                                        fontSize: '13px',
                                        fontWeight: formData.memoPriorityColor === color ? '600' : '400',
                                        transition: 'all 0.2s ease'
                                    }}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <textarea className="full-memo-area" placeholder="이곳에 자유롭게 메모를 작성하세요..." value={memoInput} onChange={(e) => setMemoInput(e.target.value)} autoFocus style={{ marginTop: '10px' }} />
                    <div className="memo-save-area">
                        {selectedMemoId &&(
                            <button className="delete-btn-transparent" onClick={handleDeleteMemo}>삭제</button>    
                        )}
                        <button className='save-btn-white' onClick={handleSaveMemo}>{selectedMemoId ? '수정 완료' : '메모 저장'}</button>  
                    </div>      
                </div>
            </div>
        )}
    </div>
  );
};
export default ScheduleMemo;