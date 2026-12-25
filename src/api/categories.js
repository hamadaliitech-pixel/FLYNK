import api from "./axios";

export const getCategories = async () => {
  const response = await api.get("/folder/category/getcategories");
  return response.data;
};

export const createCategory = async (title) => {
  const response = await api.post("/folder/category/create", { title });
  return response.data;
};

export const renameCategory = async (id, title) => {
  const response = await api.put(`/folder/category/rename/${id}`, {
    title,
  });

  return response.data;
};

export const deleteCategory = async (id) => {
  const response = await api.delete(`/folder/category/delete/${id}`);
  return response.data;
};