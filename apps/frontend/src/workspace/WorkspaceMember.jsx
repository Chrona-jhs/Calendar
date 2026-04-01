// src/workspace/WorkspaceMember.jsx
import { useState, useEffect } from 'react';
import { workspaceMemberAPI } from '../api/workspaceMemberApi';
import './WorkspaceMember.css';

/**
 * 워크스페이스 멤버 관리 컴포넌트
 * @param {number} workspaceId - 워크스페이스 ID
 * @param {Function} addNotification - 알림 추가 함수
 * @param {string} currentUserEmail - 현재 사용자 이메일
 */
const WorkspaceMember = ({ workspaceId, addNotification, currentUserId, currentUserEmail }) => {
  const [members, setMembers] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedMemberId, setSelectedMemberId] = useState(null);
  const [roleChanging, setRoleChanging] = useState(null);
  const [deletingMemberId, setDeletingMemberId] = useState(null);

  // 멤버 목록 조회
  useEffect(() => {
    if (workspaceId) {
      fetchMembers();
    }
  }, [workspaceId]);

  const fetchMembers = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await workspaceMemberAPI.list(workspaceId);
      
      let memberList = [];
      if (response?.data) {
        memberList = Array.isArray(response.data) ? response.data : [];
      } else if (Array.isArray(response)) {
        memberList = response;
      }
      
      setMembers(memberList);
    } catch (err) {
      console.error('멤버 목록 조회 실패:', err);
      setError('멤버 목록을 불러올 수 없습니다.');
      addNotification?.({
        message: '멤버 목록 조회 실패',
        type: 'error'
      });
    } finally {
      setIsLoading(false);
    }
  };

  // 현재 사용자의 역할 확인
  const getCurrentUserRole = () => {
    if (!members || members.length === 0 || !currentUserEmail) {
      return null;
    }
    const currentUser = members.find(m => m.user?.email === currentUserEmail);
    return currentUser?.role || null;
  };

  // 권한 확인 (OWNER 권한만 수정/삭제 가능)
  const hasPermission = () => {
    const currentUserRole = getCurrentUserRole();
    return currentUserRole === 'OWNER';
  };

  // 권한 없음 알림
  const showPermissionError = () => {
    addNotification?.({
      message: '권한이 없습니다. 워크스페이스 OWNER만 멤버를 관리할 수 있습니다.',
      type: 'error'
    });
  };

  // 역할 변경
  const handleChangeRole = async (memberId, newRole) => {
    // OWNER만 권한 변경 가능
    if (!hasPermission()) {
      showPermissionError();
      return;
    }

    if (roleChanging) return;

    try {
      setRoleChanging(memberId);
      
      const response = await workspaceMemberAPI.changeRole(workspaceId, memberId, newRole);
      
      // API 호출 성공 후 멤버 목록 다시 조회하여 DB 상태 동기화
      await fetchMembers();
      
      addNotification?.({
        message: '멤버 역할이 변경되었습니다.',
        type: 'success'
      });
    } catch (err) {
      console.error('역할 변경 실패:', err);
      
      // 권한 오류인 경우 처리
      if (err.response?.status === 403) {
        showPermissionError();
      } else {
        // 실패 시 멤버 목록 다시 조회
        await fetchMembers();
        addNotification?.({
          message: err.response?.data?.message || '멤버 역할 변경에 실패했습니다.',
          type: 'error'
        });
      }
    } finally {
      setRoleChanging(null);
    }
  };

  // 멤버 삭제
  const handleRemoveMember = async (memberId) => {
    // OWNER만 멤버 삭제 가능
    if (!hasPermission()) {
      showPermissionError();
      return;
    }

    if (!window.confirm('이 멤버를 정말 삭제하시겠습니까?')) {
      return;
    }

    if (deletingMemberId) return;

    try {
      setDeletingMemberId(memberId);
      
      const response = await workspaceMemberAPI.remove(workspaceId, memberId);
      
      // API 호출 성공 후 멤버 목록 다시 조회하여 DB 상태 동기화
      await fetchMembers();
      
      addNotification?.({
        message: '멤버가 삭제되었습니다.',
        type: 'success'
      });
    } catch (err) {
      console.error('멤버 삭제 실패:', err);
      
      // 권한 오류인 경우 처리
      if (err.response?.status === 403) {
        showPermissionError();
      } else {
        // 실패 시 멤버 목록 다시 조회
        await fetchMembers();
        addNotification?.({
          message: err.response?.data?.message || '멤버 삭제에 실패했습니다.',
          type: 'error'
        });
      }
    } finally {
      setDeletingMemberId(null);
    }
  };

  const handleRefresh = () => {
    fetchMembers();
  };

  if (isLoading && members.length === 0) {
    return <div className="workspace-member-loading">멤버 정보를 불러오는 중...</div>;
  }

  const isOwner = hasPermission();

  return (
    <div className="workspace-member-container">
      <div className="workspace-member-header">
        <h2>워크스페이스 멤버</h2>
        <button
          className="refresh-btn"
          onClick={handleRefresh}
          disabled={isLoading}
          title="새로고침"
        >
          ↻
        </button>
      </div>

      {error && <div className="workspace-member-error">{error}</div>}

      <div className="workspace-member-list">
        {members && members.length > 0 ? (
          members.map((member) => (
            <div key={member.id} className="workspace-member-item">
              <div className="member-info">
                <div className="member-avatar">
                  {member.user?.name?.charAt(0) || '?'}
                </div>
                <div className="member-details">
                  <div className="member-name">{member.user?.name || '사용자'}</div>
                  <div className="member-email">{member.user?.email || '-'}</div>
                </div>
              </div>

              <div className="member-actions">
                {isOwner ? (
                  <>
                    <div className="role-selector">
                      <select
                        value={member.role}
                        onChange={(e) => handleChangeRole(member.id, e.target.value)}
                        disabled={
                          roleChanging === member.id || 
                          member.user?.email === currentUserEmail
                        }
                        className={`role-select ${member.role.toLowerCase()}`}
                        title={member.user?.email === currentUserEmail ? '자신의 권한은 변경할 수 없습니다' : '역할 변경'}
                      >
                        <option value="OWNER">OWNER</option>
                        <option value="MEMBER">MEMBER</option>
                      </select>
                    </div>

                    <button
                      className="delete-btn"
                      onClick={() => handleRemoveMember(member.id)}
                      disabled={
                        deletingMemberId === member.id ||
                        member.user?.email === currentUserEmail ||
                        roleChanging === member.id
                      }
                      title={member.user?.email === currentUserEmail ? '자신을 삭제할 수 없습니다' : '멤버 삭제'}
                    >
                      삭제
                    </button>
                  </>
                ) : (
                  <div className="member-actions-disabled">관리 불가</div>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="workspace-member-empty">멤버가 없습니다.</div>
        )}
      </div>

      {isLoading && members.length > 0 && (
        <div className="workspace-member-loading-overlay">업데이트 중...</div>
      )}
    </div>
  );
};

export default WorkspaceMember;
