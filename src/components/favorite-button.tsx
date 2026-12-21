"use client";

import { Heart } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

type Props = {
  animeId: number;
  animeTitle: string;
  animeImage: string | null;
  animeScore: number | null;
  initialFavorite: boolean;
  isLoggedIn: boolean;
};

export function FavoriteButton({ animeId, animeTitle, animeImage, animeScore, initialFavorite, isLoggedIn }: Props) {
  const [fav, setFav] = useState(initialFavorite);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const toggle = async () => {
    if (!isLoggedIn) {
      router.push("/login?next=" + encodeURIComponent(`/anime/${animeId}`));
      return;
    }
    setLoading(true);
    const next = !fav;
    setFav(next);
    try {
      const res = await fetch("/api/favorites", {
        method: next ? "POST" : "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ animeId, animeTitle, animeImage, animeScore }),
      });
      if (!res.ok) {
        setFav(!next);
        if (res.status === 401) router.push("/login?next=" + encodeURIComponent(`/anime/${animeId}`));
      }
    } catch {
      setFav(!next);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={loading}
      className={`w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold border transition-colors ${
        fav
          ? "bg-rose-50 text-rose-600 border-rose-200 hover:bg-rose-100 dark:bg-rose-950/30 dark:text-rose-400 dark:border-rose-900/50"
          : "bg-[var(--bg-elev)] text-[var(--fg)] border-[var(--border)] hover:bg-[var(--bg-muted)]"
      } disabled:opacity-60`}
    >
      <Heart size={16} className={fav ? "fill-current" : ""} />
      {fav ? "Tersimpan di Favorit" : "Simpan ke Favorit"}
    </button>
  );
}
