import client from "./client";

export async function getCategories(params) {
  const res = await client.get("/categories", { params });
  return res.data.data;
}

export async function createCategory(payload) {
  const res = await client.post("/categories", payload);
  return res.data.data;
}

export async function updateCategory(id, payload) {
  const res = await client.put(`/categories/${id}`, payload);
  return res.data.data;
}

export async function deleteCategory(id) {
  await client.delete(`/categories/${id}`);
}