// src/Dashboard.jsx
import { useState, useEffect, useRef } from 'react';
import Calendar from '../calendar/Calendar';
import ScheduleMemo from '../schedulememo/ScheduleMemo';
import WorkspaceMember from '../workspace/WorkspaceMember';
import { scheduleAPI } from '../api/scheduleApi';
import { memoAPI } from '../api/memoApi';
import { alarmAPI } from '../api/alarmApi';
import './Dashboard.css';

// addNotification: 알림 추가 함수, activeCalendarId: 현재 선택된 캘린더 ID
const Dashboard = ({ 
  addNotification, 
  activeCalendarId,
  showMemberModal,
  setShowMemberModal,
  selectedWorkspaceId,
  user
}) => {
  const getTodayStr = () => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };
  //외부API불러옴(공휴일 데이터 상태 추가)
  const [holidays, setHolidays] = useState([]);

  const todayStr = getTodayStr();

  const [currentDate, setCurrentDate] = useState(new Date()); 
  const [viewMode, setViewMode] = useState('MONTH'); 

  const [events, setEvents] = useState([]);

  //외부API(공휴일 데이터를 가져오는 함수 / data.go.kr에서 제공한 키 사용)
  const fetchHolidays = async (year) => {
    const SERVICE_KEY = import.meta.env.VITE_PUBLIC_DATA_API_KEY || '';
    const url = `https://apis.data.go.kr/B090041/openapi/service/SpcdeInfoService/getHoliDeInfo?serviceKey=${SERVICE_KEY}&solYear=${year}&_type=json&numOfRows=100`;

    try {
      const response = await fetch(url);
      const data = await response.json();

      if (data.response?.body?.items?.item) {
        const item = data.response.body.items.item;
        // 데이터가 1개일 때는 객체로, 여러 개일 때는 배열로 오기 때문에 처리
        const holidayArray = Array.isArray(item) ? item : [item];
        
        // 날짜 형식을 "2026-01-01" 형태로 변환하여 저장
        const formatted = holidayArray.map(h => {
          const s = String(h.locdate);
          return {
            date: `${s.substring(0, 4)}-${s.substring(4, 6)}-${s.substring(6, 8)}`,
            name: h.dateName
          };
        });
        setHolidays(formatted);
      }
    } catch (error) {
      console.error("공휴일 정보를 불러오는 중 에러 발생:", error);
    }
  };
  // 3. 연도가 바뀔 때마다 API 호출
  useEffect(() => {
    fetchHolidays(currentDate.getFullYear());
  }, [currentDate.getFullYear()]);

  
  const [dailyMemos, setDailyMemos] = useState({});

  const [selectedMemoId, setSelectedMemoId] = useState(null);
  const [memoInput, setMemoInput] = useState(""); 
  const [editingMemoId, setEditingMemoId] = useState(null);
  const [editingMemoText, setEditingMemoText] = useState("");
  const [isAddingNewMemo, setIsAddingNewMemo] = useState(false);
  const [newMemoInput, setNewMemoInput] = useState("");

  const [rightPanelView, setRightPanelView] = useState('SELECT');
  const [activeMode, setActiveMode] = useState('CREATE'); 
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [selectedEventId, setSelectedEventId] = useState(null);
  const isDeleting = useRef(false);
  
  //  formData에 알림 관련 초기값 추가 (alarmOn, alarmMinutes, alarmRepeatType, memoPriorityColor)
  const [formData, setFormData] = useState({
    title: '',
    start: `${todayStr}T09:00`,
    end: `${todayStr}T10:00`,
    allDay: false,
    color: '#FF6B6B',
    memo: '',
    alarmOn: false,
    alarmMinutes: 30,
    alarmRepeatType: 'NONE',
    memoPriorityColor: 'YELLOW'
  });

  const [openDropdown, setOpenDropdown] = useState(null);
  
  //  팝업 메시지 상태
  const [toast, setToast] = useState(null); // { message: '...' }

  // LocalDateTime 형식으로 변환 (타임존 정보 제거)
  const formatLocalDateTime = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
  };

  // 백엔드 응답(startAt, endAt, description, color, allDay)을 프론트엔드 형식(start, end, memo, color, allDay)으로 변환
  const mapScheduleToEvent = (schedule) => ({
    id: schedule.id,
    title: schedule.title,
    start: schedule.startAt,
    end: schedule.endAt,
    memo: schedule.description || '',
    allDay: schedule.allDay ?? false,
    color: schedule.color || '#FF6B6B',
    alarmOn: false,
    alarmMinutes: 30,
    createdAt: schedule.createdAt,
    updatedAt: schedule.updatedAt
  });

  // 캘린더 전환 시 이벤트 로드 (Backend API)
  useEffect(() => {
    if (!activeCalendarId) return;
    
    const loadEvents = async () => {
      try {
        const response = await scheduleAPI.findAll(activeCalendarId);
        const data = response.data ?? response;
        const mappedEvents = Array.isArray(data) ? data.map(mapScheduleToEvent) : [];
        setEvents(mappedEvents);
      } catch (error) {
        console.error('일정 목록 조회 실패', error);
        setEvents([]);
      }
    };
    loadEvents();
  }, [activeCalendarId]);

  // 캘린더 전환 시 메모 로드 (Backend API)
  useEffect(() => {
    if (!activeCalendarId) return;
    
    const loadMemos = async () => {
      try {
        const response = await memoAPI.findAll(activeCalendarId);
        const data = response.data ?? response;
        const memosByDate = {};
        if (Array.isArray(data)) {
          data.forEach(memo => {
            // memoKey 형식: selectedDate_timestamp (예: 2026-02-15_1707982800)
            const dateMatch = memo.memoKey.split('_')[0];
            if (!memosByDate[dateMatch]) {
              memosByDate[dateMatch] = [];
            }
            memosByDate[dateMatch].push({
              id: memo.memoKey,
              text: memo.contents,
              priorityColor: memo.priorityColor
            });
          });
        }
        setDailyMemos(memosByDate);
      } catch (error) {
        console.error('메모 목록 조회 실패', error);
        setDailyMemos({});
      }
    };
    loadMemos();
  }, [activeCalendarId]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      // 드롭다운이 열려있고, 클릭한 곳이 드롭다운 영역 밖일 때만 닫기
      if (openDropdown && 
          !event.target.closest('.custom-dropdown') &&
          !event.target.classList.contains('dropdown-trigger')) {
        setOpenDropdown(null);
      }
    };
    // click 대신 mousedown 사용
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [openDropdown]);

  //  알림 시간 체크 로직 (10초마다 확인)
  useEffect(() => {
    const timer = setInterval(() => {
        const now = new Date();
        // 초/밀리초는 무시하고 분 단위까지만 비교
        const currentMinutes = Math.floor(now.getTime() / 60000);

        events.forEach(event => {
            if (event.alarmOn) {
                const eventTime = new Date(event.start);
                // 이벤트 시작 시간 - 알림 설정 시간
                const alertTime = new Date(eventTime.getTime() - event.alarmMinutes * 60000);
                const alertMinutes = Math.floor(alertTime.getTime() / 60000);

                // 현재 시간이 알림 울릴 시간과 같고, 아직 알림을 안 보냈다면(flag)
                // (여기서는 간단하게 시간만 맞으면 띄우되, 중복 방지를 위해 1분 내에만 띄움)
                if (currentMinutes === alertMinutes) {
                    setToast({ message: `⏰ "${event.title}" 일정 시작 ${event.alarmMinutes}분 전입니다.` });
                }
            }
        });
    }, 10000); // 10초마다 체크

    return () => clearInterval(timer);
  }, [events]);


  // --- 핸들러 함수들 ---
  const handleDateClick = (e, day) => {
    e.stopPropagation();
    const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    
    setSelectedDate(dateStr);
    setRightPanelView('SELECT');
    setActiveMode('CREATE');
    setFormData({ title: '', start: `${dateStr}T09:00`, end: `${dateStr}T10:00`, allDay: false, color: '#FF6B6B', memo: '', alarmOn: false, alarmMinutes: 30, alarmRepeatType: 'NONE', memoPriorityColor: 'YELLOW' });
    setMemoInput("");
    setSelectedMemoId(null);
    setIsAddingNewMemo(false);
    setEditingMemoId(null);
  };

  const handleEventClick = async (e, event) => {
    e.stopPropagation();
    setSelectedEventId(event.id);
    
    // 알람 정보 로드
    try {
      const alarmsResponse = await alarmAPI.findAll(activeCalendarId, event.id);
      const alarms = alarmsResponse.data ?? alarmsResponse;
      
      if (Array.isArray(alarms) && alarms.length > 0) {
        const alarm = alarms[0];
        // enabled가 명시적으로 false가 아니면 true로 간주
        const isEnabled = alarm.enabled !== false;
        
        if (isEnabled) {
          // 알람 시간 계산: 일정 시작 시간 - 알람 시간 = 몇 분 전
          const startTime = new Date(event.start);
          const alarmTime = new Date(alarm.alarmTime);
          const diffMs = startTime.getTime() - alarmTime.getTime();
          const diffMinutes = Math.max(Math.round(diffMs / 60000), 5); // 최소 5분

          setFormData({
            ...event,
            alarmOn: true,
            alarmMinutes: diffMinutes,
            alarmRepeatType: alarm.repeatType || 'NONE',
            memoPriorityColor: 'YELLOW'
          });
        } else {
          setFormData({
            ...event,
            alarmOn: false,
            alarmMinutes: event.allDay ? 1440 : 30,
            alarmRepeatType: 'NONE',
            memoPriorityColor: 'YELLOW'
          });
        }
      } else {
        // 알람이 없으면 초기값
        setFormData({
          ...event,
          alarmOn: false,
          alarmMinutes: event.allDay ? 1440 : 30,
          alarmRepeatType: 'NONE',
          memoPriorityColor: 'YELLOW'
        });
      }
    } catch (error) {
      console.error('알람 조회 실패', error);
      // 알람 조회 실패해도 일정은 표시
      setFormData({
        ...event,
        alarmOn: false,
        alarmMinutes: event.allDay ? 1440 : 30,
        alarmRepeatType: 'NONE',
        memoPriorityColor: 'YELLOW'
      });
    }
    
    setActiveMode('VIEW');
    setRightPanelView('EVENT');
  };

  const handleSaveEvent = async () => {
    if (!formData.title.trim()) return alert("제목을 입력해주세요.");
    if (!activeCalendarId) return alert("캘린더를 선택해주세요.");
    try {
      const request = {
        title: formData.title,
        startAt: formData.start,
        endAt: formData.end,
        description: formData.memo,
        color: formData.color,
        allDay: formData.allDay
      };
      const response = await scheduleAPI.create(activeCalendarId, request);
      const newSchedule = response.data ?? response;
      const newEvent = mapScheduleToEvent(newSchedule);
      setEvents([...events, newEvent]);

      // 알람 생성 (alarmOn이 true인 경우)
      if (formData.alarmOn) {
        try {
          const startTime = new Date(formData.start);
          const alarmTime = new Date(startTime.getTime() - formData.alarmMinutes * 60000);
          const now = new Date();
          
          // 알람 시간이 현재 시간보다 이후인 경우만 생성
          if (alarmTime > now) {
            const alarmRequest = {
              name: formData.title,
              alarmTime: formatLocalDateTime(alarmTime),
              enabled: true,
              repeatType: formData.alarmRepeatType
            };
            
            await alarmAPI.create(activeCalendarId, newSchedule.id, alarmRequest);
            
            if (addNotification) {
              addNotification(`[알림] "${newEvent.title}" 일정 ${formData.alarmMinutes}분 전 알림이 설정되었습니다.`);
            }
          } else {
            // 과거 알람 시도 시 경고
            alert(`⚠️ 알람 시간이 이미 지났습니다.\n일정은 등록되지만 알람은 설정되지 않습니다.\n\n알람 시간: ${formatLocalDateTime(alarmTime)}`);
            if (addNotification) {
              addNotification(`[일정] "${newEvent.title}" 일정이 등록되었습니다. (알람 미설정)`);
            }
          }
        } catch (alarmError) {
          console.error('알람 생성 실패', alarmError);
          // 알람 생성 실패해도 일정은 유지
        }
      } else if (addNotification) {
        addNotification(`[일정] ${selectedDate}에 "${newEvent.title}" 일정이 등록되었습니다.`);
      }

      setFormData({ ...formData, title: '', memo: '', alarmOn: false, alarmMinutes: 30, alarmRepeatType: 'NONE', memoPriorityColor: 'YELLOW' });
      setRightPanelView('SELECT');
    } catch (error) {
      console.error('일정 저장 실패', error);
      alert('일정 저장에 실패했습니다.');
    }
  };

  const handleDeleteEvent = async () => {
    if (window.confirm("삭제하시겠습니까?")) {
      try {
        const targetEvent = events.find(ev => ev.id === selectedEventId);
        
        // 알람 삭제 (있으면)
        try {
          const alarmsResponse = await alarmAPI.findAll(activeCalendarId, selectedEventId);
          const alarms = alarmsResponse.data ?? alarmsResponse;
          if (Array.isArray(alarms) && alarms.length > 0) {
            // 모든 알람 삭제
            await Promise.all(
              alarms.map(alarm => alarmAPI.delete(activeCalendarId, selectedEventId, alarm.alarmId))
            );
          }
        } catch (alarmError) {
          console.error('알람 삭제 실패', alarmError);
          // 알람 삭제 실패해도 계속 진행
        }

        // 일정 삭제
        await scheduleAPI.delete(activeCalendarId, selectedEventId);
        setEvents(events.filter(ev => ev.id !== selectedEventId));
        setActiveMode('CREATE');
        setFormData({ ...formData, title: '', memo: '', alarmOn: false, alarmMinutes: 30, alarmRepeatType: 'NONE', memoPriorityColor: 'YELLOW' });
        setRightPanelView('SELECT');
        if (targetEvent && addNotification) {
          addNotification(`[삭제] "${targetEvent.title}" 일정이 삭제되었습니다.`);
        }
      } catch (error) {
        console.error('일정 삭제 실패', error);
        alert('일정 삭제에 실패했습니다.');
      }
    }
  };

  const handleSaveMemo = async () => {
    if (!memoInput.trim()) return alert("내용을 입력해주세요.");
    if (!activeCalendarId) return alert("캘린더를 선택해주세요.");
    
    const isEdit = !!selectedMemoId;
    
    try {
      const currentMemos = Array.isArray(dailyMemos[selectedDate]) ? dailyMemos[selectedDate] : [];
      let newMemos;

      if (selectedMemoId) {
        const request = {
          contents: memoInput,
          priorityColor: formData.memoPriorityColor
        };
        console.log('[메모 수정] selectedMemoId:', selectedMemoId, 'selectedDate:', selectedDate, 'currentMemos:', currentMemos);
        const response = await memoAPI.update(activeCalendarId, selectedMemoId, request);
        const updatedMemo = response.data ?? response;
        console.log('[메모 수정 응답]', updatedMemo);
        newMemos = currentMemos.map(m => {
          console.log('[메모 비교] m.id:', m.id, '===', selectedMemoId, '?', m.id === selectedMemoId);
          return m.id === selectedMemoId ? { ...m, text: updatedMemo.contents, priorityColor: updatedMemo.priorityColor } : m;
        });
      } else {
        const memoKey = `${selectedDate}_${Date.now()}`;
        const request = {
          memoKey,
          contents: memoInput,
          priorityColor: formData.memoPriorityColor
        };
        const response = await memoAPI.create(activeCalendarId, request);
        const newMemoData = response.data ?? response;
        const newMemo = {
          id: newMemoData.memoKey,
          text: newMemoData.contents,
          priorityColor: newMemoData.priorityColor
        };
        newMemos = [...currentMemos, newMemo];
      }
      
      setDailyMemos({ ...dailyMemos, [selectedDate]: newMemos });
      setRightPanelView('SELECT'); 
      setMemoInput(""); 
      setSelectedMemoId(null); 

      if(addNotification) {
        if (isEdit) addNotification(`[메모] ${selectedDate}의 메모가 수정되었습니다.`);
        else addNotification(`[메모] ${selectedDate}에 새 메모가 등록되었습니다.`);
      }
    } catch (error) {
      console.error('메모 저장 실패', error);
      alert('메모 저장에 실패했습니다.');
    }
  };

  const handleDeleteMemo = async () => {
    if (!selectedMemoId) return;
    if (window.confirm("정말 이 메모를 삭제하시겠습니까?")) {
      try {
        await memoAPI.delete(activeCalendarId, selectedMemoId);
        const currentMemos = Array.isArray(dailyMemos[selectedDate]) ? dailyMemos[selectedDate] : [];
        const newMemos = currentMemos.filter(m => m.id !== selectedMemoId);
        setDailyMemos({ ...dailyMemos, [selectedDate]: newMemos });
        setRightPanelView('SELECT');
        setMemoInput("");
        setSelectedMemoId(null);
        if(addNotification) addNotification(`[삭제] ${selectedDate}의 메모가 삭제되었습니다.`);
      } catch (error) {
        console.error('메모 삭제 실패', error);
        alert('메모 삭제에 실패했습니다.');
      }
    }
  };

  const handleAddMemoClick = () => { setIsAddingNewMemo(!isAddingNewMemo); setNewMemoInput(""); };

  const handleSaveNewMemo = async () => {
      if (!newMemoInput.trim()) { alert("메모 내용을 입력해주세요."); return; }
      if (!activeCalendarId) return alert("캘린더를 선택해주세요.");
      try {
        const memoKey = `${selectedDate}_${Date.now()}`;
        const request = {
          memoKey,
          contents: newMemoInput,
          priorityColor: 'YELLOW'
        };
        const response = await memoAPI.create(activeCalendarId, request);
        const newMemoData = response.data ?? response;
        const currentMemos = Array.isArray(dailyMemos[selectedDate]) ? dailyMemos[selectedDate] : [];
        const newMemo = {
          id: newMemoData.memoKey,
          text: newMemoData.contents,
          priorityColor: newMemoData.priorityColor
        };
        const newMemos = [...currentMemos, newMemo];
        setDailyMemos({ ...dailyMemos, [selectedDate]: newMemos });
        setNewMemoInput("");
        setIsAddingNewMemo(false);
        if(addNotification) addNotification(`[메모] ${selectedDate}에 새 메모가 등록되었습니다.`);
      } catch (error) {
        console.error('메모 저장 실패', error);
        alert('메모 저장에 실패했습니다.');
      }
  };

  const handleMemoIconClick = (e, memo, dateStr) => {
    e.stopPropagation();
    setSelectedDate(dateStr); 
    setRightPanelView('MEMO');
    setMemoInput(memo.text); 
    setSelectedMemoId(memo.id); 
  };

  const handleInlineMemoSave = async (memoId) => {
      if (isDeleting.current) return;
      if (!editingMemoText.trim()) { alert("메모 내용이 비어있습니다.\n메모가 삭제됩니다."); handleInlineMemoDelete(memoId); return; }
      try {
        // 기존 메모의 priorityColor 유지
        const currentMemos = Array.isArray(dailyMemos[selectedDate]) ? dailyMemos[selectedDate] : [];
        const existingMemo = currentMemos.find(m => m.id === memoId);
        const priorityColor = existingMemo?.priorityColor || 'YELLOW';

        const request = {
          contents: editingMemoText,
          priorityColor
        };
        const response = await memoAPI.update(activeCalendarId, memoId, request);
        const updatedMemoData = response.data ?? response;
        setDailyMemos(prev => {
            const currentMemos = Array.isArray(prev[selectedDate]) ? prev[selectedDate] : [];
            const updatedMemos = currentMemos.map(m => 
              m.id === memoId ? { ...m, text: updatedMemoData.contents, priorityColor: updatedMemoData.priorityColor } : m
            );
            return { ...prev, [selectedDate]: updatedMemos };
        });
        setEditingMemoId(null);
        setEditingMemoText("");
      } catch (error) {
        console.error('메모 저장 실패', error);
        alert('메모 저장에 실패했습니다.');
      }
  };

  const handleInlineMemoDelete = (memoId) => {
      isDeleting.current = true;
      setTimeout(() => {
          if (window.confirm("메모를 삭제하시겠습니까?\n삭제된 메모는 복원할 수 없습니다.")) {
              (async () => {
                try {
                  await memoAPI.delete(activeCalendarId, memoId);
                  setDailyMemos(prev => {
                      const currentMemos = Array.isArray(prev[selectedDate]) ? prev[selectedDate] : [];
                      const newMemos = currentMemos.filter(m => m.id !== memoId);
                      return { ...prev, [selectedDate]: newMemos };
                  });
                  if(addNotification) addNotification(`[삭제] ${selectedDate}의 메모가 삭제되었습니다.`);
                } catch (error) {
                  console.error('메모 삭제 실패', error);
                  alert('메모 삭제에 실패했습니다.');
                }
              })();
          }
          setEditingMemoId(null);
          setEditingMemoText("");
          isDeleting.current = false;
      }, 0);
  };

  const handleInlineMemoCancel = () => { setEditingMemoId(null); setEditingMemoText(""); };
  const handleEditClick = () => { setActiveMode('EDIT'); };
  const handleUpdateEvent = async () => {
    try {
      const request = {
        title: formData.title,
        startAt: formData.start,
        endAt: formData.end,
        description: formData.memo,
        color: formData.color,
        allDay: formData.allDay
      };
      const response = await scheduleAPI.update(activeCalendarId, selectedEventId, request);
      const updatedSchedule = response.data ?? response;
      const updatedEvent = mapScheduleToEvent(updatedSchedule);
      setEvents(events.map(ev => ev.id === selectedEventId ? updatedEvent : ev));

      // 알람 관리
      try {
        const alarmsResponse = await alarmAPI.findAll(activeCalendarId, selectedEventId);
        const existingAlarms = alarmsResponse.data ?? alarmsResponse;
        const hasAlarm = Array.isArray(existingAlarms) && existingAlarms.length > 0;

        if (formData.alarmOn) {
          // 알람이 켜져 있는 경우
          const startTime = new Date(formData.start);
          const alarmTime = new Date(startTime.getTime() - formData.alarmMinutes * 60000);
          const now = new Date();
          
          // 알람 시간이 현재 시간보다 이후인 경우만 생성/수정
          if (alarmTime > now) {
            const alarmRequest = {
              name: formData.title,
              alarmTime: formatLocalDateTime(alarmTime),
              enabled: true,
              repeatType: formData.alarmRepeatType
            };

            if (hasAlarm) {
              // 기존 알람 업데이트
              await alarmAPI.update(activeCalendarId, selectedEventId, existingAlarms[0].alarmId, alarmRequest);
            } else {
              // 새 알람 생성
              await alarmAPI.create(activeCalendarId, selectedEventId, alarmRequest);
            }
          } else {
            // 과거 알람 시도 시 경고
            alert(`⚠️ 알람 시간이 이미 지났습니다.\n일정은 수정되지만 알람은 설정되지 않습니다.\n\n알람 시간: ${formatLocalDateTime(alarmTime)}`);
            // 과거 알람이면 기존 알람 삭제
            if (hasAlarm) {
              await Promise.all(
                existingAlarms.map(alarm => alarmAPI.delete(activeCalendarId, selectedEventId, alarm.alarmId))
              );
            }
          }
        } else if (hasAlarm) {
          // 알람이 꺼져 있고 기존 알람이 있으면 삭제
          await Promise.all(
            existingAlarms.map(alarm => alarmAPI.delete(activeCalendarId, selectedEventId, alarm.alarmId))
          );
        }
      } catch (alarmError) {
        console.error('알람 처리 실패', alarmError);
        // 알람 처리 실패해도 일정 수정은 완료
      }

      setActiveMode('CREATE');
      setRightPanelView('SELECT');
      if(addNotification) addNotification(`[수정] "${formData.title}" 일정이 수정되었습니다.`);
    } catch (error) {
      console.error('일정 수정 실패', error);
      alert('일정 수정에 실패했습니다.');
    }
  };
  const handleClosePanel = () => { setRightPanelView('SELECT'); setActiveMode('CREATE'); setFormData({ ...formData, title: '', memo: '', alarmOn: false, alarmMinutes: 30 }); setMemoInput(""); setSelectedMemoId(null); };
  const handlePrevClick = () => { const year = currentDate.getFullYear(); const month = currentDate.getMonth(); if (viewMode === 'YEAR') setCurrentDate(new Date(year - 1, month, 1)); else setCurrentDate(new Date(year, month - 1, 1)); };
  const handleNextClick = () => { const year = currentDate.getFullYear(); const month = currentDate.getMonth(); if (viewMode === 'YEAR') setCurrentDate(new Date(year + 1, month, 1)); else setCurrentDate(new Date(year, month + 1, 1)); };
  const handleMonthSelect = (targetMonthIndex) => { setCurrentDate(new Date(currentDate.getFullYear(), targetMonthIndex, 1)); setViewMode('MONTH'); };

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfWeek = new Date(year, month, 1).getDay();

  return (
    <div className="dashboard-container">
      <Calendar 
        viewMode={viewMode} setViewMode={setViewMode} currentDate={currentDate} year={year} month={month} daysInMonth={daysInMonth} firstDayOfWeek={firstDayOfWeek} events={events} dailyMemos={dailyMemos} selectedDate={selectedDate} todayStr={todayStr} handlePrevClick={handlePrevClick} handleNextClick={handleNextClick} handleMonthSelect={handleMonthSelect} handleDateClick={handleDateClick} handleMemoIconClick={handleMemoIconClick} handleEventClick={handleEventClick}
        holidays={holidays} //  Calendar 컴포넌트에 데이터 전달
      />
      <ScheduleMemo 
        rightPanelView={rightPanelView}
        setRightPanelView={setRightPanelView}
        activeMode={activeMode}
        setActiveMode={setActiveMode}
        selectedDate={selectedDate}
        events={events}
        dailyMemos={dailyMemos}
        formData={formData}
        setFormData={setFormData}
        memoInput={memoInput}
        setMemoInput={setMemoInput}
        newMemoInput={newMemoInput}
        setNewMemoInput={setNewMemoInput}
        isAddingNewMemo={isAddingNewMemo}
        setIsAddingNewMemo={setIsAddingNewMemo}
        editingMemoId={editingMemoId}
        setEditingMemoId={setEditingMemoId}
        editingMemoText={editingMemoText}
        setEditingMemoText={setEditingMemoText}
        selectedMemoId={selectedMemoId}
        openDropdown={openDropdown}
        setOpenDropdown={setOpenDropdown}    
        handleClosePanel={handleClosePanel}
        handleSaveEvent={handleSaveEvent}
        handleDeleteEvent={handleDeleteEvent}
        handleEditClick={handleEditClick}
        handleUpdateEvent={handleUpdateEvent}
        handleAddMemoClick={handleAddMemoClick}
        handleSaveNewMemo={handleSaveNewMemo}
        handleSaveMemo={handleSaveMemo}
        handleDeleteMemo={handleDeleteMemo}
        handleInlineMemoSave={handleInlineMemoSave}
        handleInlineMemoDelete={handleInlineMemoDelete}
        handleInlineMemoCancel={handleInlineMemoCancel}
        handleEventClick={handleEventClick}
        setSelectedEventId={setSelectedEventId}
      />


      {/* 워크스페이스 멤버 관리 모달 */}
      {showMemberModal && selectedWorkspaceId && (
        <div className="modal-overlay" onClick={() => setShowMemberModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>워크스페이스 멤버 관리</h2>
              <button
                className="modal-close-btn"
                onClick={() => setShowMemberModal(false)}
                title="닫기"
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <WorkspaceMember
                workspaceId={selectedWorkspaceId}
                currentUserId={user?.id}
                currentUserEmail={user?.email}
                addNotification={addNotification}
              />
            </div>
          </div>
        </div>
      )}
      {/*  오른쪽 아래 팝업 (Toast) */}
      {toast && (
        <div className="toast-notification">
            <span className="toast-message">{toast.message}</span>
            <button className="toast-close-btn" onClick={() => setToast(null)}>×</button>
        </div>
      )}
    </div>
  );
};

export default Dashboard;