"use client";

import { useEffect, useState } from "react";
import { ShieldCheck, Save, EyeOff } from "lucide-react";

const ALL_GENRES = [
  "Action","Adventure","Comedy","Drama","Fantasy","Horror","Mystery","Romance","Sci-Fi","Slice of Life","Sports","Supernatural","Thriller","Mecha","Music","Psychological","Ecchi","Hentai","Erotica",
];

type Props = {
  birthYear: number | null;
  birthMonth: number | null;
  blockedGenres: string[];
  blurExplicit: boolean;
};

export function ProfileSettings({ birthYear, birthMonth, blockedGenres, blurExplicit }: Props) {
  const [year, setYear] = useState(birthYear ? String(birthYear) : "");
  const [month, setMonth] = useState(birthMonth ? String(birthMonth) : "");
  const [blocked, setBlocked] = useState<string[]>(blockedGenres);
  const [blur, setBlur] = useState(blurExplicit);
  const [msg, setMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [canAccess, setCanAccess] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/preferences", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          setCanAccess(!!data.canAccessExplicit);
        }
      } catch {}
    })();
  }, []);

  const toggle = (g: string) => {
    setBlocked((prev) => prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]);
  };

  const save = async () => {
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch("/api/preferences", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          birthYear: year ? Number(year) : null,
          birthMonth: month ? Number(month) : null,
          blockedGenres: blocked,
          blurExplicit: blur,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg(data.error || "Gagal menyimpan");
        return;
      }
      setCanAccess(!!data.canAccessExplicit);
      setMsg("Pengaturan tersimpan");
      setTimeout(() => setMsg(null), 1800);
      window.location.reload();
    } catch {
      setMsg("Gagal menyimpan");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="card-surface p-5">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]">
          <ShieldCheck size={18} />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-[var(--fg)]">Kontrol Konten Eksplisit</h2>
          <p className="text-sm text-[var(--fg-muted)] mt-1">
            Konten eksplisit hanya tampil jika kamu sudah login, berusia minimal 18 tahun, dan genre eksplisit dihapus dari block list.
          </p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-[var(--fg-muted)] mb-1.5">Tahun lahir</label>
          <input value={year} onChange={(e) => setYear(e.target.value)} type="number" min={1900} max={new Date().getFullYear()} className="input-base !py-2.5 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--fg-muted)] mb-1.5">Bulan lahir</label>
          <select value={month} onChange={(e) => setMonth(e.target.value)} className="input-base !py-2.5 text-sm">
            <option value="">Pilih bulan</option>
            {Array.from({ length: 12 }).map((_, i) => <option key={i + 1} value={i + 1}>{new Date(2000, i, 1).toLocaleString("id-ID", { month: "long" })}</option>)}
          </select>
        </div>
      </div>

      <div className="mt-5">
        <p className="text-sm font-medium text-[var(--fg)] mb-2">Block tag / genre</p>
        <p className="text-xs text-[var(--fg-muted)] mb-3">
          Secara default <span className="font-medium">Ecchi, Hentai, Erotica</span> diblokir. Hilangkan dari daftar untuk mengizinkan.
        </p>
        <div className="flex flex-wrap gap-2">
          {ALL_GENRES.map((g) => {
            const active = blocked.includes(g);
            return (
              <button
                key={g}
                type="button"
                onClick={() => toggle(g)}
                className={`rounded-full px-3 py-1.5 text-xs font-medium border transition-colors ${active ? "bg-[var(--bg-muted)] text-[var(--fg)] border-[var(--border)]" : "bg-[var(--primary-soft)] text-[var(--primary-strong)] border-[var(--primary)]/30"}`}
              >
                {active ? "✓ " : ""}{g}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-5">
        <label className="flex items-start gap-3 cursor-pointer">
          <input type="checkbox" checked={blur} onChange={(e) => setBlur(e.target.checked)} className="mt-1 h-4 w-4 accent-[var(--primary)]" />
          <span>
            <span className="text-sm font-medium text-[var(--fg)] inline-flex items-center gap-1.5"><EyeOff size={15} /> Blur explicit content</span>
            <span className="block text-xs text-[var(--fg-muted)] mt-0.5">Anime eksplisit tetap muncul di galeri tapi gambar/judulnya diburamkan. Blur hilang saat membuka halaman detail.</span>
          </span>
        </label>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => void save()} disabled={saving} className="btn-primary !py-2.5 text-sm">
          <Save size={15} /> {saving ? "Menyimpan..." : "Simpan Pengaturan"}
        </button>
        <span className={`text-xs ${canAccess ? "text-[var(--primary)]" : "text-[var(--fg-muted)]"}`}>
          {canAccess ? "Konten eksplisit diizinkan untuk akunmu." : "Konten eksplisit masih dibatasi."}
        </span>
        {msg && <span className="text-xs text-[var(--fg-muted)]">{msg}</span>}
      </div>
    </div>
  );
}
