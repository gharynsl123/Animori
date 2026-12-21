"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

export function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/profile";
  const [form, setForm] = useState({ email: "", displayName: "", username: "", password: "", birthYear: String(new Date().getFullYear() - 20), birthMonth: "1" });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, birthYear: Number(form.birthYear), birthMonth: Number(form.birthMonth) }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal mendaftar");
        return;
      }
      router.push(next);
      router.refresh();
    } catch {
      setError("Terjadi kesalahan jaringan");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
          {error}
        </div>
      )}
      <div>
        <label className="block text-sm font-medium text-[var(--fg)] mb-1.5">Email</label>
        <input name="email" type="email" className="input-base" value={form.email} onChange={onChange} placeholder="nama@email.com" autoComplete="email" required />
      </div>
      <div>
        <label className="block text-sm font-medium text-[var(--fg)] mb-1.5">Display name</label>
        <input name="displayName" className="input-base" value={form.displayName} onChange={onChange} placeholder="Nama tampilan" autoComplete="nickname" required minLength={2} maxLength={50} />
        <p className="mt-1 text-xs text-[var(--fg-muted)]">Nama yang ditampilkan di profilmu.</p>
      </div>
      <div>
        <label className="block text-sm font-medium text-[var(--fg)] mb-1.5">Username</label>
        <input name="username" className="input-base" value={form.username} onChange={onChange} placeholder="username_kamu" autoComplete="username" required minLength={3} maxLength={24} pattern="[a-zA-Z0-9_]+" />
        <p className="mt-1 text-xs text-[var(--fg-muted)]">Huruf, angka, atau underscore. Minimal 3 karakter.</p>
      </div>
      <div>
        <label className="block text-sm font-medium text-[var(--fg)] mb-1.5">Password</label>
        <input name="password" type="password" className="input-base" value={form.password} onChange={onChange} placeholder="Minimal 6 karakter" autoComplete="new-password" required minLength={6} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-[var(--fg)] mb-1.5">Tahun lahir</label>
          <input name="birthYear" type="number" className="input-base" value={form.birthYear} onChange={onChange} min={1900} max={new Date().getFullYear()} required />
        </div>
        <div>
          <label className="block text-sm font-medium text-[var(--fg)] mb-1.5">Bulan lahir</label>
          <select name="birthMonth" className="input-base" value={form.birthMonth} onChange={onChange} required>
            {Array.from({ length: 12 }).map((_, i) => <option key={i + 1} value={i + 1}>{new Date(2000, i, 1).toLocaleString("id-ID", { month: "long" })}</option>)}
          </select>
        </div>
      </div>
      <p className="text-xs text-[var(--fg-muted)]">Konten eksplisit hanya bisa diakses jika usiamu 18 tahun ke atas.</p>
      <button type="submit" disabled={loading} className="btn-primary w-full">
        {loading ? "Memproses..." : "Buat Akun"}
      </button>
      <p className="text-sm text-center text-[var(--fg-muted)]">
        Sudah punya akun?{" "}
        <Link href={`/login?next=${encodeURIComponent(next)}`} className="text-[var(--primary)] font-medium hover:underline">
          Masuk
        </Link>
      </p>
    </form>
  );
}
