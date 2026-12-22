"use client";

import { useState } from "react";
import Link from "next/link";
import { Quote, RefreshCw, Search } from "lucide-react";

type AnimeQuote = {
  content: string;
  anime: { id: number; name: string; altName?: string | null };
  character: { id: number; name: string };
};

export function QuoteWidget({ initialQuote = null }: { initialQuote?: AnimeQuote | null }) {
  const [quote, setQuote] = useState<AnimeQuote | null>(initialQuote);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/quote", { cache: "no-store" });
      const data = (await res.json()) as { quote?: AnimeQuote | null };
      if (!res.ok || !data.quote) {
        setError("Quote sedang tidak tersedia. Coba lagi sebentar.");
        return;
      }
      setQuote(data.quote);
    } catch {
      setError("Gagal memuat quote.");
    } finally {
      setLoading(false);
    }
  };

  // initialQuote sudah diisi dari server; fetch klien hanya saat tombol ditekan.

  return (
    <section className="card-surface p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]">
            <Quote size={18} />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-[var(--fg)]">Quote Anime Acak</h2>
            <p className="text-sm text-[var(--fg-muted)] mt-1">
              Dari AnimeChan API. Klik judulnya untuk mencari anime terkait.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void load()}
          disabled={loading}
          className="btn-secondary !py-2 !px-3 text-xs shrink-0"
          title="Ambil quote lain"
        >
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          <span className="hidden sm:inline">Quote lain</span>
        </button>
      </div>

      <div className="mt-5 rounded-2xl border border-[var(--border)] bg-[var(--bg-muted)]/40 p-5 min-h-[120px]">
        {loading && !quote ? (
          <div className="space-y-3">
            <div className="skeleton h-4 w-full" />
            <div className="skeleton h-4 w-5/6" />
            <div className="skeleton h-4 w-2/5" />
          </div>
        ) : error && !quote ? (
          <p className="text-sm text-[var(--fg-muted)]">{error}</p>
        ) : quote ? (
          <>
            <p className="text-base sm:text-lg leading-relaxed text-[var(--fg)]">
              “{quote.content}”
            </p>
            <p className="mt-3 text-sm text-[var(--fg-muted)]">
              — <span className="font-medium text-[var(--fg)]">{quote.character.name}</span>
              {" · "}
              <span>{quote.anime.name}</span>
            </p>
          </>
        ) : (
          <p className="text-sm text-[var(--fg-muted)]">Quote belum dimuat. Klik “Quote lain” untuk mencoba.</p>
        )}
      </div>

      {quote && (
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href={`/search?mode=title&q=${encodeURIComponent(quote.anime.name)}`} className="btn-primary !py-2 text-sm">
            <Search size={15} /> Cari anime ini
          </Link>
          <Link href={`/search?mode=quote&q=${encodeURIComponent(quote.anime.name)}`} className="btn-secondary !py-2 text-sm">
            Lihat quotes anime ini
          </Link>
        </div>
      )}
      {error && quote && <p className="mt-3 text-xs text-[var(--fg-muted)]">{error}</p>}
    </section>
  );
}
