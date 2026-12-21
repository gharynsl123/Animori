import { Suspense } from "react";
import { LoginForm } from "./login-form";

export const metadata = { title: "Masuk" };

export default function LoginPage() {
  return (
    <main className="container-shell py-12">
      <div className="mx-auto max-w-md">
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-[var(--fg)]">Selamat datang kembali</h1>
          <p className="mt-2 text-[var(--fg-muted)]">Masuk untuk menyimpan favorit dan memberi rating.</p>
        </div>
        <div className="card-surface p-6 sm:p-7">
          <Suspense fallback={<div className="text-sm text-[var(--fg-muted)]">Memuat...</div>}>
            <LoginForm />
          </Suspense>
        </div>
      </div>
    </main>
  );
}
