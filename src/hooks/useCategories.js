import { useEffect, useState } from "react";
import { getCategories } from "../api/categories";

export function useCategories(type, version) {
  const key = `${type}-${version}`;
  const [state, setState] = useState({ key: null, data: [], error: "" });

  useEffect(() => {
    let ignore = false;

    getCategories({ type })
      .then((data) => {
        if (!ignore) setState({ key, data, error: "" });
      })
      .catch(() => {
        if (!ignore) setState({ key, data: [], error: "Gagal memuat kategori" });
      });

    return () => {
      ignore = true;
    };
  }, [key, type]);

  const loading = state.key !== key;

  return {
    categories: state.data,
    loading,
    error: loading ? "" : state.error,
  };
}