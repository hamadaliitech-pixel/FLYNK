import api from "./axios";

export const getBookmarks = async (params) => {
  const response = await api.get("/bookmarks/get", { params });
  return response.data;
};

export const createBookmark = async (bookmarkData) => {
  const response = await api.post("/bookmarks/create", bookmarkData);
  return response.data;
};

export const renameBookmark = async (id, title) => {
  const response = await api.patch(`/bookmarks/${id}/rename`, { title });
  return response.data;
};

export const updateBookmark = async (id, updateData) => {
  const response = await api.patch(`/bookmarks/${id}`, updateData);
  return response.data;
};

export const deleteBookmark = async (id) => {
  const response = await api.delete(`/bookmarks/delete/${id}`);
  return response.data;
};
