import { useState, useEffect, useRef, useCallback } from 'react';
import { workspaceAPI } from '../api/workspaceApi';
import { workspaceMemberAPI } from '../api/workspaceMemberApi';
import { workspaceInviteAPI } from '../api/workspaceInviteApi';

const DEFAULT_CALENDARS = { personal: [], shared: [] };

const getWorkspaceType = (workspace, typeMap) => {
	const mapped = typeMap[String(workspace.id)];
	if (mapped === 'personal' || mapped === 'shared') return mapped;
	if (typeof workspace.isShared === 'boolean') return workspace.isShared ? 'shared' : 'personal';
	if (typeof workspace.memberCount === 'number') return workspace.memberCount > 1 ? 'shared' : 'personal';
	return 'personal';
};

const mapWorkspacesToCalendars = (workspaces, typeMap) => {
	return workspaces.reduce(
		(acc, workspace) => {
			const type = getWorkspaceType(workspace, typeMap);
			acc[type].push(workspace);
			return acc;
		},
		{ personal: [], shared: [] }
	);
};

const findCalendarById = (calendars, id) => {
	return [...calendars.personal, ...calendars.shared].find((cal) => cal.id === id);
};

export const useCalendarManager = (user) => {
	const [isCalendarMenuOpen, setIsCalendarMenuOpen] = useState(false);

	// 캘린더 목록 상태
	const [calendars, setCalendars] = useState(DEFAULT_CALENDARS);
	// 현재 열려 있는 캘린더 ID
	const [activeCalendarId, setActiveCalendarId] = useState(null);
	const [newCalendarName, setNewCalendarName] = useState('');
	const [newCalendarType, setNewCalendarType] = useState('personal');
	const [newCalendarDescription, setNewCalendarDescription] = useState('');
	const [editingCalendarId, setEditingCalendarId] = useState(null);
	const [editingCalendarName, setEditingCalendarName] = useState('');
	const calendarMenuRef = useRef(null);
	// 공유 캘린더 초대코드 더미 상태
	const [inviteCode, setInviteCode] = useState('');
	const [joinCode, setJoinCode] = useState('');
	const [calendarTypeMap, setCalendarTypeMap] = useState(() => {
		const saved = localStorage.getItem('calendar_type_map');
		if (!saved) return {};
		try {
			return JSON.parse(saved);
		} catch {
			return {};
		}
	});

	// Enter 키 입력 처리
	const handleEnterKey = (event, callback) => {
		if (event.key === 'Enter') {
			event.preventDefault();
			callback();
		}
	};

	useEffect(() => {
		localStorage.setItem('calendar_type_map', JSON.stringify(calendarTypeMap));
	}, [calendarTypeMap]);

	// 캘린더 목록 로드
	const loadWorkspaces = useCallback(async () => {
		const token = localStorage.getItem('accessToken');
		if (!user || !token) {
			return;
		}
		try {
			const workspaces = await workspaceAPI.getAll();
			
			// 각 워크스페이스의 멤버 수를 조회해서 shared/personal 판단
			const updatedTypeMap = { ...calendarTypeMap };
			
			for (const workspace of workspaces) {
				const wsIdStr = String(workspace.id);
				
				// 이미 typeMap에 있으면 그 값 사용
				if (updatedTypeMap[wsIdStr]) {
					continue;
				}
				
				try {
					// 멤버 수를 조회해서 shared 판단
					const membersResponse = await workspaceMemberAPI.list(workspace.id);
					const memberList = membersResponse?.data || (Array.isArray(membersResponse) ? membersResponse : []);
					const memberCount = memberList.length;
					
					// 멤버가 2명 이상이면 shared, 1명이면 personal
					updatedTypeMap[wsIdStr] = memberCount > 1 ? 'shared' : 'personal';
				} catch (err) {
					// 멤버 조회 실패시 default로 personal
					console.warn(`멤버 조회 실패 (workspace ${workspace.id}):`, err);
					updatedTypeMap[wsIdStr] = 'personal';
				}
			}
			
			// 업데이트된 typeMap으로 캘린더 분류
			if (JSON.stringify(updatedTypeMap) !== JSON.stringify(calendarTypeMap)) {
				setCalendarTypeMap(updatedTypeMap);
				const mapped = mapWorkspacesToCalendars(workspaces, updatedTypeMap);
				setCalendars(mapped);
			} else {
				const mapped = mapWorkspacesToCalendars(workspaces, calendarTypeMap);
				setCalendars(mapped);
			}
		} catch (error) {
			console.error('워크스페이스 목록 조회 실패', error);
		}
	}, [user, calendarTypeMap]);

	useEffect(() => {
		let isMounted = true;
		const run = async () => {
			try {
				if (!user) {
					setCalendars(DEFAULT_CALENDARS);
					setActiveCalendarId(null);
					return;
				}
				await loadWorkspaces();
			} catch (error) {
				if (!isMounted) return;
				console.error('워크스페이스 목록 조회 실패', error);
			}
		};
		run();
		return () => {
			isMounted = false;
		};
	}, [user, calendarTypeMap, loadWorkspaces]);

	// 마지막으로 열었던 캘린더 복원
	useEffect(() => {
		const savedActiveId = localStorage.getItem('active_calendar_id');
		if (savedActiveId) {
			setActiveCalendarId(Number(savedActiveId));
		}
	}, []);

	// 활성 캘린더 저장
	useEffect(() => {
		if (activeCalendarId !== null) {
			localStorage.setItem('active_calendar_id', String(activeCalendarId));
		}
	}, [activeCalendarId]);

	// 활성 캘린더가 삭제된 경우, 첫 번째 캘린더로 복구
	useEffect(() => {
		const all = [...calendars.personal, ...calendars.shared];
		if (all.length === 0) return;
		const exists = all.some((cal) => cal.id === activeCalendarId);
		if (!exists) {
			setActiveCalendarId(all[0].id);
		}
	}, [calendars, activeCalendarId]);

	// 메뉴 바깥 클릭 시 닫기
	useEffect(() => {
		const handleClickOutside = (event) => {
			if (isCalendarMenuOpen && calendarMenuRef.current && !calendarMenuRef.current.contains(event.target)) {
				setIsCalendarMenuOpen(false);
				setEditingCalendarId(null);
			}
		};
		document.addEventListener('mousedown', handleClickOutside);
		return () => document.removeEventListener('mousedown', handleClickOutside);
	}, [isCalendarMenuOpen]);

	// 캘린더 생성
	const handleCreateCalendar = async () => {
		const name = newCalendarName.trim();
		if (!name) return;
		try {
			const created = await workspaceAPI.create(name, newCalendarDescription.trim());
			setCalendars((prev) => ({
				...prev,
				[newCalendarType]: [...prev[newCalendarType], created]
			}));
			setCalendarTypeMap((prev) => ({
				...prev,
				[String(created.id)]: newCalendarType
			}));
			// 생성 즉시 해당 캘린더로 전환
			setActiveCalendarId(created.id);
			setIsCalendarMenuOpen(false);
			setNewCalendarName('');
			setNewCalendarDescription('');
		} catch (error) {
			console.error('워크스페이스 생성 실패', error);
			alert('워크스페이스 생성에 실패했습니다.');
		}
	};

	// 캘린더 이름 수정 시작
	const startEditCalendar = (calendar) => {
		setEditingCalendarId(calendar.id);
		setEditingCalendarName(calendar.name);
	};

	// 캘린더 이름 수정 저장
	const saveEditCalendar = async (type) => {
		const name = editingCalendarName.trim();
		if (!name) return;
		const current = findCalendarById(calendars, editingCalendarId);
		if (!current) return;
		try {
			const updated = await workspaceAPI.update(editingCalendarId, name, current.description || '');
			setCalendars((prev) => ({
				...prev,
				[type]: prev[type].map((cal) => (cal.id === editingCalendarId ? { ...cal, ...updated } : cal))
			}));
			setEditingCalendarId(null);
			setEditingCalendarName('');
		} catch (error) {
			console.error('워크스페이스 수정 실패', error);
			alert('워크스페이스 수정에 실패했습니다.');
		}
	};

	// 캘린더 삭제
	const deleteCalendar = async (type, id) => {
		// 영구 삭제 확인
		const confirmed = window.confirm('이 캘린더를 영구 삭제할까요? 삭제하면 복구할 수 없습니다.');
		if (!confirmed) return;
		try {
			await workspaceAPI.delete(id);
			setCalendars((prev) => ({
				...prev,
				[type]: prev[type].filter((cal) => cal.id !== id)
			}));
			setCalendarTypeMap((prev) => {
				const next = { ...prev };
				delete next[String(id)];
				return next;
			});
		} catch (error) {
			console.error('워크스페이스 삭제 실패', error);
			alert('워크스페이스 삭제에 실패했습니다.');
		}
	};

	// 캘린더 선택
	const selectCalendar = (id) => {
		setActiveCalendarId(id);
		setIsCalendarMenuOpen(false);
	};

	// 현재 선택된 캘린더 이름 계산
	const getActiveCalendarName = () => {
		if (activeCalendarId === null) return '캘린더';
		const all = [...calendars.personal, ...calendars.shared];
		const found = all.find((cal) => cal.id === activeCalendarId);
		return found ? found.name : '캘린더';
	};

	// 현재 선택된 캘린더가 공유 캘린더인지 확인
	const isActiveSharedCalendar = () => {
		if (activeCalendarId === null) return false;
		return calendars.shared.some((cal) => cal.id === activeCalendarId);
	};

	const getResponseData = (response) => {
		if (!response) return null;
		return response.data ?? response;
	};

	// 초대 코드 생성
	const generateInviteCode = async () => {
		if (!activeCalendarId) {
			alert('캘린더를 먼저 선택해주세요.');
			return;
		}
		try {
			const response = await workspaceInviteAPI.createInvite(activeCalendarId);
			const code = getResponseData(response);
			if (!code) {
				throw new Error('초대 코드 생성 실패');
			}
			setInviteCode(code);
		} catch (error) {
			console.error('초대 코드 생성 실패', error);
			alert('초대 코드 생성에 실패했습니다.');
		}
	};

	// 초대 코드 복사
	const copyInviteCode = async () => {
		if (!inviteCode) return;
		try {
			await navigator.clipboard.writeText(inviteCode);
			alert('초대 코드가 복사되었습니다.');
		} catch {
			alert('복사에 실패했습니다.');
		}
	};

	// 코드로 참여
	const joinWithCode = async () => {
		const trimmed = joinCode.trim();
		if (!trimmed) return;
		if (!activeCalendarId) {
			alert('캘린더를 먼저 선택해주세요.');
			return;
		}
		try {
			const beforeIds = new Set(
				[...calendars.personal, ...calendars.shared].map((cal) => cal.id)
			);
			await workspaceInviteAPI.acceptInvite(activeCalendarId, trimmed);
			setJoinCode('');
			setInviteCode('');
			const workspaces = await workspaceAPI.getAll();
			const newIds = workspaces
				.filter((workspace) => !beforeIds.has(workspace.id))
				.map((workspace) => workspace.id);

			if (newIds.length > 0) {
				setCalendarTypeMap((prev) => {
					const next = { ...prev };
					newIds.forEach((id) => {
						next[String(id)] = 'shared';
					});
					return next;
				});
				const nextMap = {
					...calendarTypeMap,
					...newIds.reduce((acc, id) => {
						acc[String(id)] = 'shared';
						return acc;
					}, {})
				};
				setCalendars(mapWorkspacesToCalendars(workspaces, nextMap));
			} else {
				setCalendars(mapWorkspacesToCalendars(workspaces, calendarTypeMap));
			}
			alert('캘린더에 참여했습니다.');
		} catch (error) {
			console.error('초대 코드 참여 실패', error);
			alert('초대 코드 참여에 실패했습니다.');
		}
	};

	return {
		calendarMenuRef,
		isCalendarMenuOpen,
		setIsCalendarMenuOpen,
		calendars,
		setCalendars,
		activeCalendarId,
		setActiveCalendarId,
		newCalendarName,
		setNewCalendarName,
		newCalendarType,
		setNewCalendarType,
		newCalendarDescription,
		setNewCalendarDescription,
		editingCalendarId,
		setEditingCalendarId,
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
		joinWithCode
	};
};
