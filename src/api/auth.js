import api from "./axios";

export const login = async (userData) => {
  const response = await api.post("/auth/Login", userData);
  return response.data;
};

export const checkAuth = async () => {
  const response = await api.get("/check");
  return response.data;
};

export const logout = async () => {
  const response = await api.post("/auth/Logout");
  return response.data;
};

export const signup = async (userData) => {
  const response = await api.post("/auth/SignUp", userData);
  return response.data;
};

export const forgotPassword = async (email) => {
  const response = await api.post("/auth/forgot-password", {
    email,
  });
  return response.data;
};



export const resetPassword = async (token, password) => {
  const response = await api.post(
    `/auth/reset-password/${token}`,
    { password }
  );

  return response.data;
};
