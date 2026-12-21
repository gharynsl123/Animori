"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/profile";
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal masuk");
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
        <label className="block text-sm font-medium text-[var(--fg)] mb-1.5">Email atau Username</label>
        <input
          className="input-base"
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
          placeholder="nama@email.com atau username"
          autoComplete="username"
          required
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-[var(--fg)] mb-1.5">Password</label>
        <input
          className="input-base"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Masukkan password"
          autoComplete="current-password"
          required
        />
      </div>
      <button type="submit" disabled={loading} className="btn-primary w-full">
        {loading ? "Memproses..." : "Masuk"}
      </button>
      <p className="text-sm text-center text-[var(--fg-muted)]">
        Belum punya akun?{" "}
        <Link href={`/register?next=${encodeURIComponent(next)}`} className="text-[var(--primary)] font-medium hover:underline">
          Daftar
        </Link>
      </p>
    </form>
  );
}
