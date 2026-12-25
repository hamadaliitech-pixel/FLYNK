import api from "./axios";

export const getFolders = async () => {
  const response = await api.get("/folder/getfolders");
  return response.data;
};

export const createFolder = async (name) => {
  const response = await api.post("/folder/create", { name });
  return response.data;
};

export const renameFolder = async (id, name) => {
  const response = await api.patch(`/folder/${id}/rename`, { name });
  return response.data;
};

export const deleteFolder = async (id) => {
  const response = await api.delete(`/folder/${id}`);
  return response.data;
};
