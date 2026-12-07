import client from "./client";

export async function getTransfers(params) {
  const res = await client.get("/transfers", { params });
  return res.data; // { status, message, data, meta }
}

export async function createTransfer(payload) {
  const res = await client.post("/transfers", payload);
  return res.data.data;
}

export async function updateTransfer(id, payload) {
  const res = await client.put(`/transfers/${id}`, payload);
  return res.data.data;
}

export async function deleteTransfer(id) {
  await client.delete(`/transfers/${id}`);
}