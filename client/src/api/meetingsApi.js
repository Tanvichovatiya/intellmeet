import api from "./axios";

export const getMeetings = (params) => api.get("/meetings", { params });
export const getMeeting = (id) => api.get(`/meetings/${id}`);
export const getMeetingByRoom = (roomId) => api.get(`/meetings/room/${roomId}`);
export const createMeeting = (data) => api.post("/meetings", data);
export const updateMeeting = (id, data) => api.patch(`/meetings/${id}`, data);
export const deleteMeeting = (id) => api.delete(`/meetings/${id}`);
export const startMeeting = (id) => api.post(`/meetings/${id}/start`);
export const endMeeting = (id) => api.post(`/meetings/${id}/end`);
export const joinMeeting = (id, data) => api.post(`/meetings/${id}/join`, data);
export const getDashboard = (params) => api.get("/meetings/dashboard", { params });
export const getMessages = (meetingId, params) =>
  api.get(`/meetings/${meetingId}/messages`, { params });
export const sendMessage = (meetingId, data) =>
  api.post(`/meetings/${meetingId}/messages`, data);
export const getNote = (meetingId) => api.get(`/meetings/${meetingId}/notes`);
export const updateNote = (meetingId, data) =>
  api.put(`/meetings/${meetingId}/notes`, data);
