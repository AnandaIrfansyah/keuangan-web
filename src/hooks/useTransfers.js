import { useEffect, useState } from "react";
import { getTransfers } from "../api/transfers";

export function useTransfers(version) {
  const [state, setState] = useState({ key: null, data: [], error: "" });

  useEffect(() => {
    let ignore = false;

    getTransfers({ per_page: 10 })
      .then((res) => {
        if (!ignore) setState({ key: version, data: res.data, error: "" });
      })
      .catch(() => {
        if (!ignore) {
          setState({ key: version, data: [], error: "Gagal memuat transfer" });
        }
      });

    return () => {
      ignore = true;
    };
  }, [version]);

  const loading = state.key !== version;

  return {
    transfers: state.data,
    loading,
    error: loading ? "" : state.error,
  };
}