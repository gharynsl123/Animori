"use client";

import { Star } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

type Props = {
  animeId: number;
  animeTitle: string;
  animeImage: string | null;
  initialRating: number | null;
  isLoggedIn: boolean;
};

export function RatingControl({ animeId, animeTitle, animeImage, initialRating, isLoggedIn }: Props) {
  const [rating, setRating] = useState<number | null>(initialRating);
  const [hover, setHover] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const router = useRouter();

  const submit = async (value: number) => {
    if (!isLoggedIn) {
      router.push("/login?next=" + encodeURIComponent(`/anime/${animeId}`));
      return;
    }
    setSaving(true);
    const prev = rating;
    setRating(value);
    try {
      const res = await fetch("/api/ratings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ animeId, score: value, animeTitle, animeImage }),
      });
      if (!res.ok) {
        setRating(prev);
        if (res.status === 401) router.push("/login?next=" + encodeURIComponent(`/anime/${animeId}`));
      } else {
        router.refresh();
      }
    } catch {
      setRating(prev);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-1.5">
        {Array.from({ length: 10 }).map((_, i) => {
          const value = i + 1;
          const active = (hover ?? rating ?? 0) >= value;
          return (
            <button
              key={value}
              type="button"
              disabled={saving}
              onMouseEnter={() => setHover(value)}
              onMouseLeave={() => setHover(null)}
              onClick={() => submit(value)}
              className="p-0.5 disabled:opacity-60"
              aria-label={`Beri rating ${value}`}
              title={`${value}`}
            >
              <Star
                size={22}
                className={active ? "fill-amber-400 text-amber-400" : "text-[var(--border)] hover:text-amber-300"}
              />
            </button>
          );
        })}
        <span className="ml-2 text-sm text-[var(--fg-muted)]">
          {rating ? <span className="font-semibold text-[var(--fg)]">{rating}/10</span> : "Pilih skor 1-10"}
        </span>
      </div>
      {!isLoggedIn && (
        <p className="mt-2 text-xs text-[var(--fg-muted)]">
          <button onClick={() => router.push("/login?next=" + encodeURIComponent(`/anime/${animeId}`))} className="underline text-[var(--primary)]">Masuk</button> untuk memberi rating.
        </p>
      )}
      {isLoggedIn && rating && (
        <p className="mt-2 text-xs text-[var(--fg-muted)]">Rating kamu: {rating}/10. Klik bintang lain untuk mengubah.</p>
      )}
    </div>
  );
}
