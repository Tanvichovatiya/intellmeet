import api from "./axios";

export const updateProfile = (data) => api.patch("/users/profile", data);
export const uploadAvatar = (file) => {
  const form = new FormData();
  form.append("avatar", file);
  return api.post("/users/avatar", form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};
