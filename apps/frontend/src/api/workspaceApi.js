// src/api/workspaceApi.js
import axiosInstance from './axiosInstance';

// ============ Workspace API ============
export const workspaceAPI = {
  /**
   * 워크스페이스 생성
   * @param {string} name - 워크스페이스 이름
   * @param {string} description - 워크스페이스 설명 (선택)
   * @returns {Promise<WorkspaceResponse>}
   */
  create: async (name, description = '') => {
    const response = await axiosInstance.post('/api/workspaces', { name, description });
    return response.data;
  },

  /**
   * 워크스페이스 목록 조회
   * @returns {Promise<WorkspaceResponse[]>}
   */
  getAll: async () => {
    const response = await axiosInstance.get('/api/workspaces');
    return response.data;
  },

  /**
   * 워크스페이스 단건 조회
   * @param {number} id - 워크스페이스 ID
   * @returns {Promise<WorkspaceResponse>}
   */
  getById: async (id) => {
    const response = await axiosInstance.get(`/api/workspaces/${id}`);
    return response.data;
  },

  /**
   * 워크스페이스 수정
   * @param {number} id - 워크스페이스 ID
   * @param {string} name - 워크스페이스 이름
   * @param {string} description - 워크스페이스 설명 (선택)
   * @returns {Promise<WorkspaceResponse>}
   */
  update: async (id, name, description = '') => {
    const response = await axiosInstance.put(`/api/workspaces/${id}`, { name, description });
    return response.data;
  },

  /**
   * 워크스페이스 삭제
   * @param {number} id - 워크스페이스 ID
   * @returns {Promise<void>}
   */
  delete: async (id) => {
    const response = await axiosInstance.delete(`/api/workspaces/${id}`);
    return response.data;
  },
};