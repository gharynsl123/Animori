import { Suspense } from "react";
import { RegisterForm } from "./register-form";

export const metadata = { title: "Daftar" };

export default function RegisterPage() {
  return (
    <main className="container-shell py-12">
      <div className="mx-auto max-w-md">
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-[var(--fg)]">Buat akun Animori</h1>
          <p className="mt-2 text-[var(--fg-muted)]">Simpan anime favorit dan beri rating versimu sendiri.</p>
        </div>
        <div className="card-surface p-6 sm:p-7">
          <Suspense fallback={<div className="text-sm text-[var(--fg-muted)]">Memuat...</div>}>
            <RegisterForm />
          </Suspense>
        </div>
      </div>
    </main>
  );
}
