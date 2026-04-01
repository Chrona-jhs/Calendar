import axiosInstance from './axiosInstance';

// ============ Alarm API ============
export const alarmAPI = {
  /**
   * 알람 생성
   * @param {number} workspaceId - 워크스페이스 ID
   * @param {number} scheduleId - 일정 ID
   * @param {object} request - 알람 생성 요청
   * @param {string} request.name - 알람 이름
   * @param {string} request.alarmTime - 알람 시간 (ISO 8601 형식)
   * @param {boolean} request.enabled - 활성화 여부
   * @param {string} request.repeatType - 반복 유형 (NONE | DAILY | WEEKLY)
   * @returns {Promise<ApiResponse<AlarmResponse>>}
   */
  create: async (workspaceId, scheduleId, request) => {
    return await axiosInstance.post(
      `/api/workspaces/${workspaceId}/schedules/${scheduleId}/alarms`,
      request
    );
  },

  /**
   * 알람 목록 조회
   * @param {number} workspaceId - 워크스페이스 ID
   * @param {number} scheduleId - 일정 ID
   * @returns {Promise<ApiResponse<AlarmResponse[]>>}
   */
  findAll: async (workspaceId, scheduleId) => {
    return await axiosInstance.get(
      `/api/workspaces/${workspaceId}/schedules/${scheduleId}/alarms`
    );
  },

  /**
   * 알람 수정
   * @param {number} workspaceId - 워크스페이스 ID
   * @param {number} scheduleId - 일정 ID
   * @param {number} alarmId - 알람 ID
   * @param {object} request - 알람 수정 요청
   * @param {string} request.name - 알람 이름
   * @param {string} request.alarmTime - 알람 시간 (ISO 8601 형식)
   * @param {boolean} request.enabled - 활성화 여부
   * @param {string} request.repeatType - 반복 유형 (NONE | DAILY | WEEKLY)
   * @returns {Promise<ApiResponse<AlarmResponse>>}
   */
  update: async (workspaceId, scheduleId, alarmId, request) => {
    return await axiosInstance.put(
      `/api/workspaces/${workspaceId}/schedules/${scheduleId}/alarms/${alarmId}`,
      request
    );
  },

  /**
   * 알람 삭제
   * @param {number} workspaceId - 워크스페이스 ID
   * @param {number} scheduleId - 일정 ID
   * @param {number} alarmId - 알람 ID
   * @returns {Promise<ApiResponse<void>>}
   */
  delete: async (workspaceId, scheduleId, alarmId) => {
    return await axiosInstance.delete(
      `/api/workspaces/${workspaceId}/schedules/${scheduleId}/alarms/${alarmId}`
    );
  },
};
