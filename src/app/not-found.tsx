import Link from "next/link";

export default function NotFound() {
  return (
    <main className="container-shell py-20 text-center">
      <p className="text-sm font-semibold text-[var(--primary)] mb-2">404</p>
      <h1 className="text-3xl font-bold text-[var(--fg)]">Halaman tidak ditemukan</h1>
      <p className="mt-3 text-[var(--fg-muted)]">Halaman yang kamu cari tidak ada atau sudah dipindahkan.</p>
      <Link href="/" className="btn-primary mt-6 inline-flex">Kembali ke Beranda</Link>
    </main>
  );
}
