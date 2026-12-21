"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { BookmarkPlus, Check, Minus, Plus, Trash2 } from "lucide-react";

type Status = "plan_to_watch" | "watching" | "completed" | "on_hold" | "dropped";

type Entry = {
  animeId: number;
  status: Status;
  progress: number;
  animeEpisodes: number | null;
};

const STATUS_OPTIONS: { value: Status; label: string }[] = [
  { value: "plan_to_watch", label: "Plan to Watch" },
  { value: "watching", label: "Watching" },
  { value: "completed", label: "Completed" },
  { value: "on_hold", label: "On Hold" },
  { value: "dropped", label: "Dropped" },
];

export function ListControls({
  animeId,
  animeTitle,
  animeImage,
  animeEpisodes,
  isLoggedIn,
}: {
  animeId: number;
  animeTitle: string;
  animeImage: string | null;
  animeEpisodes: number | null;
  isLoggedIn: boolean;
}) {
  const router = useRouter();
  const [entry, setEntry] = useState<Entry | null>(null);
  const [status, setStatus] = useState<Status>("plan_to_watch");
  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoggedIn) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/list?animeId=${animeId}`, { cache: "no-store" });
        const data = await res.json();
        if (!cancelled && data.entry) {
          setEntry(data.entry);
          setStatus(data.entry.status);
          setProgress(data.entry.progress ?? 0);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [animeId, isLoggedIn]);

  const max = animeEpisodes ?? undefined;
  const clampedProgress = useMemo(() => {
    const p = Math.max(0, Math.floor(progress || 0));
    return max != null ? Math.min(p, max) : p;
  }, [progress, max]);

  const save = async (next?: Partial<{ status: Status; progress: number }>) => {
    if (!isLoggedIn) {
      router.push("/login?next=" + encodeURIComponent(`/anime/${animeId}`));
      return;
    }
    const nextStatus = next?.status ?? status;
    let nextProgress = next?.progress ?? clampedProgress;
    if (max != null) nextProgress = Math.min(nextProgress, max);
    if (nextStatus === "completed" && max != null) nextProgress = max;
    if (nextStatus === "plan_to_watch") nextProgress = 0;

    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch("/api/list", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          animeId,
          animeTitle,
          animeImage,
          animeEpisodes,
          status: nextStatus,
          progress: nextProgress,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg(data.error || "Gagal menyimpan");
        if (res.status === 401) router.push("/login?next=" + encodeURIComponent(`/anime/${animeId}`));
        return;
      }
      setEntry(data.entry);
      setStatus(data.entry.status);
      setProgress(data.entry.progress);
      setMsg("Tersimpan");
      router.refresh();
    } catch {
      setMsg("Gagal menyimpan");
    } finally {
      setSaving(false);
      setTimeout(() => setMsg(null), 1500);
    }
  };

  const remove = async () => {
    if (!isLoggedIn) return;
    setSaving(true);
    try {
      await fetch("/api/list", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ animeId }),
      });
      setEntry(null);
      setStatus("plan_to_watch");
      setProgress(0);
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="card-surface p-4 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-[var(--fg)] flex items-center gap-2"><BookmarkPlus size={16} className="text-[var(--primary)]" /> Daftar Tonton</p>
          <p className="text-xs text-[var(--fg-muted)] mt-0.5">Atur status dan progress episode.</p>
        </div>
        {entry && (
          <button type="button" onClick={remove} disabled={saving} className="inline-flex items-center gap-1.5 text-xs text-[var(--fg-muted)] hover:text-[var(--danger)]">
            <Trash2 size={14} /> Hapus
          </button>
        )}
      </div>

      <div>
        <label className="block text-xs font-medium text-[var(--fg-muted)] mb-1.5">Status</label>
        <select
          value={status}
          onChange={(e) => {
            const v = e.target.value as Status;
            setStatus(v);
            if (entry || isLoggedIn) void save({ status: v, progress: clampedProgress });
          }}
          disabled={saving || loading}
          className="input-base !py-2.5 text-sm"
        >
          {STATUS_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </div>

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="block text-xs font-medium text-[var(--fg-muted)]">Progress episode</label>
          <span className="text-xs text-[var(--fg-muted)]">{clampedProgress}{max != null ? ` / ${max}` : ""}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--bg-elev)] hover:bg-[var(--bg-muted)]"
            onClick={() => { const v = Math.max(0, clampedProgress - 1); setProgress(v); void save({ progress: v }); }}
            disabled={saving || loading || clampedProgress <= 0}
            aria-label="Kurangi"
          >
            <Minus size={15} />
          </button>
          <input
            type="number"
            min={0}
            max={max}
            value={clampedProgress}
            onChange={(e) => setProgress(Number(e.target.value))}
            onBlur={() => void save({ progress: clampedProgress })}
            className="input-base !py-2 text-sm text-center"
          />
          <button
            type="button"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--bg-elev)] hover:bg-[var(--bg-muted)]"
            onClick={() => { const v = max != null ? Math.min(max, clampedProgress + 1) : clampedProgress + 1; setProgress(v); void save({ progress: v }); }}
            disabled={saving || loading || (max != null && clampedProgress >= max)}
            aria-label="Tambah"
          >
            <Plus size={15} />
          </button>
        </div>
        <p className="mt-2 text-[11px] text-[var(--fg-muted)]">
          {max != null ? `Total ${max} episode (sesuai data anime).` : "Jumlah episode belum diketahui, progress tetap bisa disimpan."}
        </p>
      </div>

      <div className="flex items-center justify-between gap-3">
        <button type="button" onClick={() => void save()} disabled={saving || loading} className="btn-primary !py-2 !px-3 text-sm w-full">
          <Check size={15} />
          {entry ? "Simpan Perubahan" : "Tambahkan ke List"}
        </button>
      </div>

      {msg && <p className="text-xs text-[var(--primary)]">{msg}</p>}
      {!isLoggedIn && <p className="text-xs text-[var(--fg-muted)]">Masuk untuk menyimpan ke list.</p>}
    </div>
  );
}
