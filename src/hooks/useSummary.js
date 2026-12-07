import { useEffect, useState } from "react";
import { getSummary } from "../api/summary";
import { periodRange } from "../utils/format";

export function useSummary(period) {
  const [state, setState] = useState({ period: null, data: null, error: "" });

  useEffect(() => {
    let ignore = false;

    getSummary(periodRange(period))
      .then((data) => {
        if (!ignore) setState({ period, data, error: "" });
      })
      .catch((err) => {
        if (!ignore) {
          setState({
            period,
            data: null,
            error: err.response?.data?.message || "Gagal memuat ringkasan",
          });
        }
      });

    return () => {
      ignore = true;
    };
  }, [period]);

  const loading = state.period !== period;

  return {
    summary: state.data,
    loading,
    error: loading ? "" : state.error,
  };
}