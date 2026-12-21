import { TraceClient } from "./trace-client";

export const metadata = {
  title: "Cari Anime dari Gambar",
  description: "Upload screenshot anime untuk menemukan judul dan episode menggunakan trace.moe.",
};

export default function TracePage() {
  return (
    <main className="container-shell py-8">
      <div className="max-w-3xl">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--fg)]">Cari Anime dari Screenshot</h1>
        <p className="mt-2 text-[var(--fg-muted)]">
          Upload gambar scene anime, dan kami akan coba cari judul serta perkiraan episodenya lewat trace.moe.
        </p>
      </div>
      <div className="mt-8">
        <TraceClient />
      </div>
    </main>
  );
}
