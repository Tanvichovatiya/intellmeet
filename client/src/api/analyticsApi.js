import api from "./axios";

export const getUserAnalytics = () => api.get("/analytics/me");
