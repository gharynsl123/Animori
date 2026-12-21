"use client";

import { useEffect, useMemo, useState } from "react";
import { Star } from "lucide-react";
import { useRouter } from "next/navigation";

type Props = {
  animeId: number;
  animeTitle: string;
  totalEpisodes: number | null;
  isLoggedIn: boolean;
};

type EpRating = { episode: number; score: number };

export function EpisodeRating({ animeId, animeTitle, totalEpisodes, isLoggedIn }: Props) {
  const router = useRouter();
  const [ratings, setRatings] = useState<Record<number, number>>({});
  const [episode, setEpisode] = useState<number>(1);
  const [score, setScore] = useState<number>(8);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoggedIn) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/episode-ratings?animeId=${animeId}`, { cache: "no-store" });
        const data = await res.json();
        if (!cancelled && Array.isArray(data.ratings)) {
          const map: Record<number, number> = {};
          for (const r of data.ratings as EpRating[]) map[r.episode] = r.score;
          setRatings(map);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [animeId, isLoggedIn]);

  const maxEp = totalEpisodes ?? 2000;
  const episodeOptions = useMemo(() => {
    const count = Math.min(totalEpisodes ?? 100, 200);
    return Array.from({ length: count }, (_, i) => i + 1);
  }, [totalEpisodes]);

  const save = async (ep: number, val: number) => {
    if (!isLoggedIn) {
      router.push("/login?next=" + encodeURIComponent(`/anime/${animeId}`));
      return;
    }
    setSaving(true);
    setMsg(null);
    const prev = ratings[ep];
    setRatings((p) => ({ ...p, [ep]: val }));
    try {
      const res = await fetch("/api/episode-ratings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ animeId, animeTitle, episode: ep, score: val }),
      });
      if (!res.ok) {
        setRatings((p) => {
          const n = { ...p };
          if (prev === undefined) delete n[ep]; else n[ep] = prev;
          return n;
        });
        if (res.status === 401) router.push("/login?next=" + encodeURIComponent(`/anime/${animeId}`));
        else setMsg("Gagal menyimpan rating episode.");
        return;
      }
      setMsg(`Rating episode ${ep} tersimpan.`);
      router.refresh();
    } catch {
      setRatings((p) => {
        const n = { ...p };
        if (prev === undefined) delete n[ep]; else n[ep] = prev;
        return n;
      });
      setMsg("Gagal menyimpan rating episode.");
    } finally {
      setSaving(false);
      setTimeout(() => setMsg(null), 1500);
    }
  };

  const ratedList = Object.entries(ratings)
    .map(([ep, sc]) => ({ episode: Number(ep), score: sc }))
    .sort((a, b) => a.episode - b.episode);

  return (
    <div className="mt-8 rounded-2xl border border-[var(--border)] bg-[var(--bg-elev)] p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-[var(--fg)]">Rating per Episode</h2>
          <p className="text-sm text-[var(--fg-muted)] mt-1">
            Beri nilai untuk episode yang sudah kamu tonton.
            {totalEpisodes ? ` Total ${totalEpisodes} episode.` : " Total episode belum diketahui."}
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-col sm:flex-row gap-3 sm:items-end">
        <div className="sm:w-40">
          <label className="block text-xs font-medium text-[var(--fg-muted)] mb-1.5">Episode</label>
          {totalEpisodes && totalEpisodes <= 200 ? (
            <select value={episode} onChange={(e) => setEpisode(Number(e.target.value))} className="input-base !py-2.5 text-sm">
              {episodeOptions.map((ep) => (
                <option key={ep} value={ep}>Episode {ep}</option>
              ))}
            </select>
          ) : (
            <input
              type="number"
              min={1}
              max={maxEp}
              value={episode}
              onChange={(e) => setEpisode(Math.max(1, Number(e.target.value) || 1))}
              className="input-base !py-2.5 text-sm"
            />
          )}
        </div>
        <div className="flex-1">
          <label className="block text-xs font-medium text-[var(--fg-muted)] mb-1.5">Skor (1-10)</label>
          <div className="flex flex-wrap gap-1.5">
            {Array.from({ length: 10 }).map((_, i) => {
              const v = i + 1;
              const active = score >= v;
              return (
                <button
                  key={v}
                  type="button"
                  onClick={() => setScore(v)}
                  className={`h-9 w-9 rounded-lg border text-sm font-medium transition-colors ${active ? "bg-[var(--primary-soft)] border-[var(--primary)]/30 text-[var(--primary-strong)]" : "bg-[var(--bg)] border-[var(--border)] text-[var(--fg-muted)] hover:bg-[var(--bg-muted)]"}`}
                >
                  {v}
                </button>
              );
            })}
          </div>
        </div>
        <button
          type="button"
          onClick={() => void save(episode, score)}
          disabled={saving || loading}
          className="btn-primary !py-2.5 text-sm sm:self-end"
        >
          {saving ? "Menyimpan..." : "Simpan Rating Ep"}
        </button>
      </div>

      {!isLoggedIn && (
        <p className="mt-3 text-xs text-[var(--fg-muted)]">
          <button onClick={() => router.push("/login?next=" + encodeURIComponent(`/anime/${animeId}`))} className="underline text-[var(--primary)]">Masuk</button> untuk memberi rating per episode.
        </p>
      )}

      {msg && <p className="mt-3 text-xs text-[var(--primary)]">{msg}</p>}

      <div className="mt-5">
        <p className="text-sm font-medium text-[var(--fg)] mb-2">Episode yang sudah kamu rating</p>
        {loading ? (
          <p className="text-sm text-[var(--fg-muted)]">Memuat...</p>
        ) : ratedList.length === 0 ? (
          <p className="text-sm text-[var(--fg-muted)]">Belum ada rating episode.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {ratedList.map((r) => (
              <button
                key={r.episode}
                type="button"
                onClick={() => { setEpisode(r.episode); setScore(r.score); }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-xs text-[var(--fg)] hover:bg-[var(--bg-muted)]"
                title={`Edit episode ${r.episode}`}
              >
                <span className="text-[var(--fg-muted)]">Ep {r.episode}</span>
                <span className="inline-flex items-center gap-0.5 font-semibold">
                  <Star size={11} className="fill-amber-400 text-amber-400" /> {r.score}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
