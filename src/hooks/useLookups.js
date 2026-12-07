import { useEffect, useState } from "react";
import { getCategories } from "../api/categories";
import { getWallets } from "../api/wallets";

export function useLookups() {
  const [categories, setCategories] = useState([]);
  const [wallets, setWallets] = useState([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    Promise.all([getCategories(), getWallets()])
      .then(([cats, wals]) => {
        if (ignore) return;
        setCategories(cats);
        setWallets(wals);
        setReady(true);
      })
      .catch(() => {
        if (!ignore) setError("Gagal memuat kategori dan dompet");
      });

    return () => {
      ignore = true;
    };
  }, []);

  return { categories, wallets, ready, error };
}