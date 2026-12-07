import { useEffect, useState } from "react";
import { getWallets } from "../api/wallets";

export function useWallets(version) {
  const [state, setState] = useState({ key: null, data: [], error: "" });

  useEffect(() => {
    let ignore = false;

    getWallets()
      .then((data) => {
        if (!ignore) setState({ key: version, data, error: "" });
      })
      .catch(() => {
        if (!ignore) {
          setState({ key: version, data: [], error: "Gagal memuat dompet" });
        }
      });

    return () => {
      ignore = true;
    };
  }, [version]);

  const loading = state.key !== version;

  return {
    wallets: state.data,
    loading,
    error: loading ? "" : state.error,
  };
}