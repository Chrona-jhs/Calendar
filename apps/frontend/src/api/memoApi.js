import axiosInstance from './axiosInstance';

// ============ Memo API ============
export const memoAPI = {
  /**
   * 메모 생성
   * @param {number} workspaceId - 워크스페이스 ID
   * @param {object} request - 메모 생성 요청
   * @param {string} request.memoKey - 메모 키 (사용자 지정 ID)
   * @param {string} request.contents - 메모 내용
   * @param {string} request.priorityColor - 우선순위 색상 (RED | YELLOW | GREEN)
   * @returns {Promise<ApiResponse<MemoResponse>>}
   */
  create: async (workspaceId, request) => {
    return await axiosInstance.post(`/api/workspaces/${workspaceId}/memos`, request);
  },

  /**
   * 메모 목록 조회
   * @param {number} workspaceId - 워크스페이스 ID
   * @returns {Promise<ApiResponse<MemoResponse[]>>}
   */
  findAll: async (workspaceId) => {
    return await axiosInstance.get(`/api/workspaces/${workspaceId}/memos`);
  },

  /**
   * 메모 수정
   * @param {number} workspaceId - 워크스페이스 ID
   * @param {string} memoKey - 메모 키
   * @param {object} request - 메모 수정 요청
   * @param {string} request.contents - 메모 내용
   * @param {string} request.priorityColor - 우선순위 색상 (RED | YELLOW | GREEN)
   * @returns {Promise<ApiResponse<MemoResponse>>}
   */
  update: async (workspaceId, memoKey, request) => {
    return await axiosInstance.put(`/api/workspaces/${workspaceId}/memos/${encodeURIComponent(memoKey)}`, request);
  },

  /**
   * 메모 삭제
   * @param {number} workspaceId - 워크스페이스 ID
   * @param {string} memoKey - 메모 키
   * @returns {Promise<ApiResponse<void>>}
   */
  delete: async (workspaceId, memoKey) => {
    return await axiosInstance.delete(`/api/workspaces/${workspaceId}/memos/${encodeURIComponent(memoKey)}`);
  },
};
