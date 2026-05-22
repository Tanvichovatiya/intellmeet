import api from "./axios";

export const getTeams = (params) => api.get("/teams", { params });
export const getTeam = (id) => api.get(`/teams/${id}`);
export const createTeam = (data) => api.post("/teams", data);
export const inviteMember = (teamId, data) => api.post(`/teams/${teamId}/invite`, data);
export const acceptInvite = (token) => api.post("/teams/invites/accept", { token });
