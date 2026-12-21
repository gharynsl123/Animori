"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Upload, ScanSearch, Clock, Film, ExternalLink, Image as ImageIcon } from "lucide-react";

type TraceResult = {
  anilist: number | { id: number; title?: { romaji?: string; english?: string; native?: string } } | null;
  filename: string;
  episode: number | null;
  from: number;
  to: number;
  similarity: number;
  video?: string;
  image?: string;
};

type TraceResponse = {
  error?: string;
  result?: TraceResult[];
};

function formatTime(seconds: number) {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, "0")}`;
}

function anilistIdOf(result: TraceResult): number | null {
  if (!result.anilist) return null;
  if (typeof result.anilist === "number") return result.anilist;
  return result.anilist.id ?? null;
}

function titleOf(result: TraceResult): string {
  if (result.anilist && typeof result.anilist === "object") {
    return result.anilist.title?.english || result.anilist.title?.romaji || result.anilist.title?.native || result.filename;
  }
  return result.filename;
}

export function TraceClient() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<TraceResult[]>([]);

  const onFile = (f: File | null) => {
    setFile(f);
    setError(null);
    setResults([]);
    if (preview) URL.revokeObjectURL(preview);
    setPreview(f ? URL.createObjectURL(f) : null);
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError("Pilih gambar screenshot dulu.");
      return;
    }
    setLoading(true);
    setError(null);
    setResults([]);
    try {
      const form = new FormData();
      form.append("image", file);
      // Ask trace.moe to include AniList info
      const res = await fetch("https://api.trace.moe/search?anilistInfo", {
        method: "POST",
        body: form,
      });
      const data = (await res.json()) as TraceResponse;
      if (!res.ok) {
        setError(data.error || "Gagal mencari. Coba gambar lain.");
        return;
      }
      const list = (data.result || []).filter((r) => r.similarity >= 0.75).slice(0, 6);
      if (list.length === 0) {
        setError("Tidak ditemukan kecocokan yang cukup jelas. Coba screenshot yang lebih tajam.");
        return;
      }
      setResults(list);
    } catch {
      setError("Gagal menghubungi trace.moe. Periksa koneksi internetmu.");
    } finally {
      setLoading(false);
    }
  };

  const top = results[0];

  const note = useMemo(() => {
    if (!top) return null;
    const pct = Math.round(top.similarity * 100);
    if (pct >= 92) return "Kecocokan tinggi.";
    if (pct >= 85) return "Kecocokan cukup baik, tapi tetap cek hasilnya.";
    return "Kecocokan rendah-menengah, mungkin perlu screenshot lain.";
  }, [top]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[420px_1fr] gap-6 items-start">
      <div className="card-surface p-5">
        <form onSubmit={onSubmit} className="space-y-4">
          <label className="block">
            <span className="block text-sm font-medium text-[var(--fg)] mb-2">Gambar screenshot</span>
            <div className="relative flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-[var(--border)] bg-[var(--bg-muted)]/60 p-6 text-center hover:bg-[var(--bg-muted)] transition-colors min-h-[220px] overflow-hidden">
              {preview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={preview} alt="Preview" className="absolute inset-0 h-full w-full object-contain bg-[var(--bg-muted)]" />
              ) : (
                <>
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]">
                    <ImageIcon size={22} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[var(--fg)]">Klik untuk pilih gambar</p>
                    <p className="text-xs text-[var(--fg-muted)] mt-1">JPG, PNG, atau WEBP. Gunakan screenshot scene yang jelas.</p>
                  </div>
                </>
              )}
              <input
                type="file"
                accept="image/*"
                className="absolute inset-0 cursor-pointer opacity-0"
                onChange={(e) => onFile(e.target.files?.[0] || null)}
              />
            </div>
          </label>

          {file && (
            <div className="flex items-center justify-between gap-3 text-xs text-[var(--fg-muted)]">
              <span className="truncate">{file.name}</span>
              <button type="button" onClick={() => onFile(null)} className="text-[var(--primary)] hover:underline shrink-0">Hapus</button>
            </div>
          )}

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
              {error}
            </div>
          )}

          <button type="submit" disabled={loading || !file} className="btn-primary w-full">
            <ScanSearch size={18} />
            {loading ? "Mencari..." : "Cari Judul Anime"}
          </button>

          <p className="text-xs text-[var(--fg-muted)] leading-relaxed">
            Didukung oleh <a href="https://trace.moe" target="_blank" rel="noreferrer" className="underline">trace.moe</a>. Hasil bisa tidak akurat untuk gambar yang di-crop berat, blur, atau diedit.
          </p>
        </form>
      </div>

      <div className="space-y-4">
        {!results.length && !loading && (
          <div className="card-surface p-8 text-center text-[var(--fg-muted)]">
            <Upload size={28} className="mx-auto mb-3 text-[var(--primary)]" />
            <p className="font-medium text-[var(--fg)]">Hasil pencarian akan muncul di sini</p>
            <p className="text-sm mt-1">Upload screenshot dari anime yang ingin kamu cari.</p>
          </div>
        )}

        {loading && (
          <div className="card-surface p-6 space-y-4">
            <div className="skeleton h-5 w-40" />
            <div className="skeleton h-24 w-full" />
            <div className="skeleton h-24 w-full" />
          </div>
        )}

        {top && (
          <div className="card-surface p-5 border-[var(--primary)]/30">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[var(--primary)]">Kecocokan terbaik</p>
                <h2 className="text-lg font-semibold text-[var(--fg)] mt-1">{titleOf(top)}</h2>
                <p className="text-sm text-[var(--fg-muted)] mt-1">{note} ({Math.round(top.similarity * 100)}%)</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3 text-sm text-[var(--fg-muted)] mb-4">
              <span className="inline-flex items-center gap-1.5"><Film size={15} /> Episode {top.episode ?? "?"}</span>
              <span className="inline-flex items-center gap-1.5"><Clock size={15} /> {formatTime(top.from)} - {formatTime(top.to)}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {anilistIdOf(top) && (
                <Link href={`/anime/${anilistIdOf(top)}`} className="btn-primary !py-2 text-sm">
                  Buka Detail Anime
                </Link>
              )}
              {top.video && (
                <a href={top.video} target="_blank" rel="noreferrer" className="btn-secondary !py-2 text-sm">
                  Lihat Cuplikan <ExternalLink size={14} />
                </a>
              )}
            </div>
          </div>
        )}

        {results.length > 1 && (
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-[var(--fg)]">Kemungkinan lain</h3>
            {results.slice(1).map((r, idx) => {
              const id = anilistIdOf(r);
              return (
                <div key={`${r.filename}-${idx}`} className="card-surface p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-medium text-[var(--fg)] truncate">{titleOf(r)}</p>
                    <p className="text-xs text-[var(--fg-muted)] mt-1">
                      Ep {r.episode ?? "?"} · {formatTime(r.from)} · {Math.round(r.similarity * 100)}% cocok
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {id && <Link href={`/anime/${id}`} className="btn-secondary !py-1.5 !px-3 text-xs">Detail</Link>}
                    {r.video && <a href={r.video} target="_blank" rel="noreferrer" className="btn-secondary !py-1.5 !px-3 text-xs">Cuplikan</a>}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
