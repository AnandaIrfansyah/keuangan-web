import client from "./client";

export async function getWallets() {
  const res = await client.get("/wallets");
  return res.data.data;
}

export async function createWallet(payload) {
  const res = await client.post("/wallets", payload);
  return res.data.data;
}

export async function updateWallet(id, payload) {
  const res = await client.put(`/wallets/${id}`, payload);
  return res.data.data;
}

export async function deleteWallet(id) {
  await client.delete(`/wallets/${id}`);
}