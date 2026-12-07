import client from "./client";

export async function getSummary(params) {
  const res = await client.get("/summary", { params });
  const d = res.data.data;

  return {
    income: Number(d.income),
    expense: Number(d.expense),
    balance: Number(d.balance),
    shopeefood: {
      income: Number(d.shopeefood.income),
      expense: Number(d.shopeefood.expense),
      net: Number(d.shopeefood.net),
    },
  };
}