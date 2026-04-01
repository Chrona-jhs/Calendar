import axiosInstance from './axiosInstance';

// ============ Workspace Invite API ============
export const workspaceInviteAPI = {
  /**
   * 워크스페이스 초대코드 생성
   * @param {number} workspaceId - 워크스페이스 ID
   * @returns {Promise<ApiResponse<string>>}
   */
  createInvite: async (workspaceId) => {
    return await axiosInstance.post(`/api/workspaces/${workspaceId}/invites`);
  },

  /**
   * 초대코드로 워크스페이스 참여
   * @param {number} workspaceId - 워크스페이스 ID
   * @param {string} code - 초대 코드
   * @returns {Promise<ApiResponse<void>>}
   */
  acceptInvite: async (workspaceId, code) => {
    return await axiosInstance.post(`/api/workspaces/${workspaceId}/invites/accept`, null, {
      params: { code },
    });
  },
};
