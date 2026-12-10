import { useEffect, useState } from "react";
import { getSummary } from "../api/summary";

export function useSummary(from, to) {
  const key = `${from}|${to}`;
  const [state, setState] = useState({ key: null, data: null, error: "" });

  useEffect(() => {
    if (!from || !to) return;

    let ignore = false;

    getSummary({ date_from: from, date_to: to })
      .then((data) => {
        if (!ignore) setState({ key, data, error: "" });
      })
      .catch((err) => {
        if (!ignore) {
          setState({
            key,
            data: null,
            error: err.response?.data?.message || "Gagal memuat ringkasan",
          });
        }
      });

    return () => {
      ignore = true;
    };
  }, [from, to, key]);

  const loading = state.key !== key;

  return {
    summary: state.data,
    loading,
    error: loading ? "" : state.error,
  };
}