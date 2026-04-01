import axiosInstance from './axiosInstance';

// ============ Schedule API ============
export const scheduleAPI = {
  /**
   * 일정 생성
   * @param {number} workspaceId - 워크스페이스 ID
   * @param {object} request - 일정 생성 요청
   * @param {string} request.title - 일정 제목
   * @param {string} request.startAt - 시작 일시 (ISO 8601)
   * @param {string} request.endAt - 종료 일시 (ISO 8601)
   * @param {string} request.description - 일정 설명 (선택)
   * @returns {Promise<ApiResponse<ScheduleResponse>>}
   */
  create: async (workspaceId, request) => {
    return await axiosInstance.post(`/api/workspaces/${workspaceId}/schedules`, request);
  },

  /**
   * 일정 전체 조회
   * @param {number} workspaceId - 워크스페이스 ID
   * @returns {Promise<ApiResponse<ScheduleResponse[]>>}
   */
  findAll: async (workspaceId) => {
    return await axiosInstance.get(`/api/workspaces/${workspaceId}/schedules`);
  },

  /**
   * 일정 단건 조회
   * @param {number} workspaceId - 워크스페이스 ID
   * @param {number} scheduleId - 일정 ID
   * @returns {Promise<ApiResponse<ScheduleResponse>>}
   */
  findById: async (workspaceId, scheduleId) => {
    return await axiosInstance.get(`/api/workspaces/${workspaceId}/schedules/${scheduleId}`);
  },

  /**
   * 일정 수정
   * @param {number} workspaceId - 워크스페이스 ID
   * @param {number} scheduleId - 일정 ID
   * @param {object} request - 일정 수정 요청
   * @param {string} request.title - 일정 제목 (선택)
   * @param {string} request.startAt - 시작 일시 (선택)
   * @param {string} request.endAt - 종료 일시 (선택)
   * @param {string} request.description - 일정 설명 (선택)
   * @returns {Promise<ApiResponse<ScheduleResponse>>}
   */
  update: async (workspaceId, scheduleId, request) => {
    return await axiosInstance.patch(`/api/workspaces/${workspaceId}/schedules/${scheduleId}`, request);
  },

  /**
   * 일정 삭제
   * @param {number} workspaceId - 워크스페이스 ID
   * @param {number} scheduleId - 일정 ID
   * @returns {Promise<ApiResponse<void>>}
   */
  delete: async (workspaceId, scheduleId) => {
    return await axiosInstance.delete(`/api/workspaces/${workspaceId}/schedules/${scheduleId}`);
  },
};
