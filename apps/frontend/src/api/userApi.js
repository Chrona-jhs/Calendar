import axiosInstance from './axiosInstance';

// ============ User API ============
export const userAPI = {
  /**
   * 현재 사용자 프로필 조회
   * @returns {Promise<ApiResponse<UserResponse>>}
   */
  getProfile: async () => {
    return await axiosInstance.get('/api/users/me');
  },

  /**
   * 사용자 프로필 업데이트
   * @param {object} request - 프로필 업데이트 요청
   * @param {string} request.name - 사용자 이름
   * @param {string} request.password - 새 비밀번호 (선택)
   * @returns {Promise<ApiResponse<UserResponse>>}
   */
  updateProfile: async (request) => {
    return await axiosInstance.patch('/api/users/me', request);
  },

  /**
   * 비밀번호 변경
   * @param {object} request - 비밀번호 변경 요청
   * @param {string} request.currentPassword - 현재 비밀번호
   * @param {string} request.newPassword - 새 비밀번호
   * @returns {Promise<ApiResponse<void>>}
   */
  changePassword: async (request) => {
    return await axiosInstance.patch('/api/users/me/password', request);
  },
};
