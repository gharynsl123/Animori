import { Suspense } from "react";
import Link from "next/link";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";
import { searchAnime, getTrendingAnime, getPopularAnime, getSeasonalAnime } from "@/lib/anilist";
import { AnimeCard, AnimeCardSkeleton } from "@/components/anime-card";
import { getViewerPreferences } from "@/lib/preferences";
import { canAccessExplicit, filterExplicit, shouldBlur } from "@/lib/content";

export const metadata = {
  title: "Jelajah Anime",
  description: "Cari dan jelajahi anime berdasarkan judul.",
};

type Props = {
  searchParams: Promise<{ q?: string; page?: string; sort?: string }>;
};

export default async function SearchPage({ searchParams }: Props) {
  const sp = await searchParams;
  const q = (sp.q || "").trim();
  const sort = sp.sort || "trending";
  const page = Math.max(1, Number(sp.page || "1") || 1);

  return (
    <main className="container-shell py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--fg)]">Jelajah Anime</h1>
        <p className="mt-2 text-[var(--fg-muted)]">Cari judul anime atau telusuri daftar populer.</p>
      </div>

      <form action="/search" className="mb-6 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--fg-muted)]" />
          <input
            name="q"
            defaultValue={q}
            placeholder="Cari judul anime... (contoh: Naruto, Frieren)"
            className="input-base !pl-10"
          />
        </div>
        <input type="hidden" name="sort" value={q ? "relevance" : sort} />
        <button type="submit" className="btn-primary sm:w-auto">Cari</button>
      </form>

      {!q && (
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
                href={`/search?sort=${opt.key}`}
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

      {q && (
        <p className="mb-5 text-sm text-[var(--fg-muted)]">
          Hasil pencarian untuk <span className="font-semibold text-[var(--fg)]">&quot;{q}&quot;</span>
        </p>
      )}

      <Suspense key={`${q}-${sort}-${page}`} fallback={<GridSkeleton />}>
        <Results q={q} sort={sort} page={page} />
      </Suspense>
    </main>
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
