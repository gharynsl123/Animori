import { Suspense } from "react";
import Link from "next/link";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";
import { searchAnime, getTrendingAnime, getPopularAnime, getSeasonalAnime } from "@/lib/anilist";
import { AnimeCard, AnimeCardSkeleton } from "@/components/anime-card";
import { getViewerPreferences } from "@/lib/preferences";
import { canAccessExplicit, filterExplicit, shouldBlur } from "@/lib/content";
import { getQuotesByAnime, uniqueAnimeNames } from "@/lib/animechan";
import { Quote, MessageSquareQuote } from "lucide-react";

export const metadata = {
  title: "Jelajah Anime",
  description: "Cari dan jelajahi anime berdasarkan judul.",
};

type Props = {
  searchParams: Promise<{ q?: string; page?: string; sort?: string; mode?: string }>;
};

export default async function SearchPage({ searchParams }: Props) {
  const sp = await searchParams;
  const q = (sp.q || "").trim();
  const sort = sp.sort || "trending";
  const page = Math.max(1, Number(sp.page || "1") || 1);
  const mode = sp.mode === "quote" ? "quote" : "title";

  return (
    <main className="container-shell py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--fg)]">Jelajah Anime</h1>
        <p className="mt-2 text-[var(--fg-muted)]">Cari judul anime, atau cari lewat quote dari AnimeChan.</p>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {[
          { key: "title", label: "Judul Anime", icon: Search },
          { key: "quote", label: "Cari by Quote", icon: MessageSquareQuote },
        ].map((opt) => {
          const active = mode === opt.key;
          const Icon = opt.icon;
          const href = opt.key === "title"
            ? `/search?mode=title${q ? `&q=${encodeURIComponent(q)}` : ""}`
            : `/search?mode=quote${q ? `&q=${encodeURIComponent(q)}` : ""}`;
          return (
            <Link
              key={opt.key}
              href={href}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium border transition-colors ${
                active
                  ? "bg-[var(--primary-soft)] text-[var(--primary-strong)] border-[var(--primary)]/30"
                  : "bg-[var(--bg-elev)] text-[var(--fg-muted)] border-[var(--border)] hover:bg-[var(--bg-muted)] hover:text-[var(--fg)]"
              }`}
            >
              <Icon size={15} /> {opt.label}
            </Link>
          );
        })}
      </div>

      <form action="/search" className="mb-6 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--fg-muted)]" />
          <input
            name="q"
            defaultValue={q}
            placeholder={mode === "quote" ? "Masukkan judul anime untuk melihat quotenya... (contoh: Naruto)" : "Cari judul anime... (contoh: Naruto, Frieren)"}
            className="input-base !pl-10"
          />
        </div>
        <input type="hidden" name="mode" value={mode} />
        <input type="hidden" name="sort" value={q && mode === "title" ? "relevance" : sort} />
        <button type="submit" className="btn-primary sm:w-auto">Cari</button>
      </form>

      {!q && mode === "title" && (
        <div className="mb-6 flex flex-wrap gap-2">
          {[
            { key: "trending", label: "Sedang Tren" },
            { key: "popular", label: "Paling Populer" },
            { key: "seasonal", label: "Musim Ini" },
          ].map((opt) => {
            const active = sort === opt.key;
            return (
              <Link
                key={opt.key}
                href={`/search?mode=title&sort=${opt.key}`}
                className={`rounded-full px-4 py-2 text-sm font-medium border transition-colors ${
                  active
                    ? "bg-[var(--primary-soft)] text-[var(--primary-strong)] border-[var(--primary)]/30"
                    : "bg-[var(--bg-elev)] text-[var(--fg-muted)] border-[var(--border)] hover:bg-[var(--bg-muted)] hover:text-[var(--fg)]"
                }`}
              >
                {opt.label}
              </Link>
            );
          })}
        </div>
      )}

      {!q && mode === "quote" && (
        <div className="card-surface p-5 mb-6 text-sm text-[var(--fg-muted)]">
          Masukkan nama anime (mis. <span className="font-medium text-[var(--fg)]">Naruto</span>, <span className="font-medium text-[var(--fg)]">One Piece</span>) untuk menampilkan quote dari AnimeChan, lalu klik judul animenya untuk membuka detail.
        </div>
      )}

      {q && (
        <p className="mb-5 text-sm text-[var(--fg-muted)]">
          {mode === "quote" ? "Hasil quote untuk " : "Hasil pencarian untuk "}
          <span className="font-semibold text-[var(--fg)]">&quot;{q}&quot;</span>
        </p>
      )}

      <Suspense key={`${mode}-${q}-${sort}-${page}`} fallback={<GridSkeleton />}>
        {mode === "quote" && q ? <QuoteResults q={q} /> : <Results q={q} sort={sort} page={page} />}
      </Suspense>
    </main>
  );
}

async function QuoteResults({ q }: { q: string }) {
  const [quotes, prefs] = await Promise.all([getQuotesByAnime(q), getViewerPreferences()]);
  const includeAdult = canAccessExplicit(prefs);

  let animeMatches: Awaited<ReturnType<typeof searchAnime>> | null = null;
  try {
    const data = await searchAnime(q, 1, 12, includeAdult);
    animeMatches = { ...data, media: filterExplicit(data.media, prefs) };
  } catch {
    animeMatches = null;
  }

  if (quotes.length === 0 && (!animeMatches || animeMatches.media.length === 0)) {
    return (
      <div className="card-surface p-10 text-center">
        <p className="text-lg font-semibold text-[var(--fg)]">Quote tidak ditemukan</p>
        <p className="text-sm text-[var(--fg-muted)] mt-2">
          Coba nama anime lain. AnimeChan mencocokkan berdasarkan nama anime (contoh: Naruto, One Piece, Bleach).
        </p>
      </div>
    );
  }

  const names = uniqueAnimeNames(quotes).slice(0, 8);

  return (
    <div className="space-y-8">
      {quotes.length > 0 && (
        <section>
          <div className="flex items-center gap-2 mb-4">
            <Quote size={18} className="text-[var(--primary)]" />
            <h2 className="text-xl font-semibold text-[var(--fg)]">Quote ditemukan</h2>
          </div>
          <div className="space-y-3">
            {quotes.map((quote, idx) => (
              <div key={`${quote.character.id}-${idx}`} className="card-surface p-5">
                <p className="text-[15px] leading-relaxed text-[var(--fg)]">“{quote.content}”</p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm text-[var(--fg-muted)]">
                    — <span className="font-medium text-[var(--fg)]">{quote.character.name}</span>
                    <span className="mx-1.5">·</span>
                    <span>{quote.anime.name}</span>
                  </p>
                  <Link
                    href={`/search?mode=title&q=${encodeURIComponent(quote.anime.name)}`}
                    className="btn-secondary !py-1.5 !px-3 text-xs"
                  >
                    Cari anime ini
                  </Link>
                </div>
              </div>
            ))}
          </div>
          {names.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {names.map((name) => (
                <Link
                  key={name}
                  href={`/search?mode=title&q=${encodeURIComponent(name)}`}
                  className="chip hover:bg-[var(--bg-muted)]"
                >
                  {name}
                </Link>
              ))}
            </div>
          )}
        </section>
      )}

      {animeMatches && animeMatches.media.length > 0 && (
        <section>
          <div className="flex items-center gap-2 mb-4">
            <Search size={18} className="text-[var(--primary)]" />
            <h2 className="text-xl font-semibold text-[var(--fg)]">Anime yang cocok</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {animeMatches.media.map((anime) => (
              <AnimeCard key={anime.id} anime={anime} blur={shouldBlur(anime, prefs)} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

async function Results({ q, sort, page }: { q: string; sort: string; page: number }) {
  const prefs = await getViewerPreferences();
  const includeAdult = canAccessExplicit(prefs);
  let data;
  try {
    if (q) {
      data = await searchAnime(q, page, 24, includeAdult);
    } else if (sort === "popular") {
      data = await getPopularAnime(page, 24, includeAdult);
    } else if (sort === "seasonal") {
      data = await getSeasonalAnime(page, 24, includeAdult);
    } else {
      data = await getTrendingAnime(page, 24, includeAdult);
    }
  } catch {
    return (
      <div className="card-surface p-8 text-center">
        <p className="text-[var(--fg)] font-medium">Gagal memuat data anime.</p>
        <p className="text-sm text-[var(--fg-muted)] mt-1">Coba lagi beberapa saat lagi.</p>
      </div>
    );
  }

  data = { ...data, media: filterExplicit(data.media, prefs) };

  if (!data.media.length) {
    return (
      <div className="card-surface p-10 text-center">
        <p className="text-lg font-semibold text-[var(--fg)]">Tidak ada hasil</p>
        <p className="text-sm text-[var(--fg-muted)] mt-2">Coba kata kunci lain atau periksa ejaan judulnya.</p>
      </div>
    );
  }

  const base = q
    ? `/search?q=${encodeURIComponent(q)}`
    : `/search?sort=${encodeURIComponent(sort)}`;

  return (
    <>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
        {data.media.map((anime) => (
          <AnimeCard key={anime.id} anime={anime} blur={shouldBlur(anime, prefs)} />
        ))}
      </div>

      <div className="mt-10 flex items-center justify-center gap-3">
        {page > 1 ? (
          <Link href={`${base}&page=${page - 1}`} className="btn-secondary !py-2">
            <ChevronLeft size={16} /> Sebelumnya
          </Link>
        ) : (
          <span className="btn-secondary !py-2 opacity-40 pointer-events-none"><ChevronLeft size={16} /> Sebelumnya</span>
        )}
        <span className="text-sm text-[var(--fg-muted)] px-2">
          Halaman <span className="font-medium text-[var(--fg)]">{data.pageInfo.currentPage}</span>
          {!data.pageInfo.hasNextPage
            ? ` dari ${data.pageInfo.currentPage}`
            : data.pageInfo.lastPage && data.pageInfo.lastPage <= 50
              ? ` dari ${data.pageInfo.lastPage}`
              : ""}
        </span>
        {data.pageInfo.hasNextPage ? (
          <Link href={`${base}&page=${page + 1}`} className="btn-secondary !py-2">
            Berikutnya <ChevronRight size={16} />
          </Link>
        ) : (
          <span className="btn-secondary !py-2 opacity-40 pointer-events-none">Berikutnya <ChevronRight size={16} /></span>
        )}
      </div>
    </>
  );
}

function GridSkeleton() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
      {Array.from({ length: 24 }).map((_, i) => (
        <AnimeCardSkeleton key={i} />
      ))}
    </div>
  );
}
