import axiosInstance from './axiosInstance';

// ============ Workspace Member API ============
export const workspaceMemberAPI = {
  /**
   * 워크스페이스 멤버 목록 조회
   * @param {number} workspaceId - 워크스페이스 ID
   * @returns {Promise<ApiResponse<WorkspaceMemberEntity[]>>}
   */
  list: async (workspaceId) => {
    return await axiosInstance.get(`/api/workspaces/${workspaceId}/members`);
  },

  /**
   * 멤버 역할 변경
   * @param {number} workspaceId - 워크스페이스 ID
   * @param {number} memberId - 멤버 ID
   * @param {string} role - WorkspaceRole (OWNER | MEMBER)
   * @returns {Promise<ApiResponse<void>>}
   */
  changeRole: async (workspaceId, memberId, role) => {
    return await axiosInstance.patch(`/api/workspaces/${workspaceId}/members/${memberId}/role`, null, {
      params: { role },
    });
  },

  /**
   * 멤버 제거
   * @param {number} workspaceId - 워크스페이스 ID
   * @param {number} memberId - 멤버 ID
   * @returns {Promise<ApiResponse<void>>}
   */
  remove: async (workspaceId, memberId) => {
    return await axiosInstance.delete(`/api/workspaces/${workspaceId}/members/${memberId}`);
  },
};
