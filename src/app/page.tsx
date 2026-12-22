import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, Search, ScanSearch, TrendingUp, CalendarDays, Star, SlidersHorizontal } from "lucide-react";
import { getAnimeByFilter, getTrendingAnime, getPopularAnime, getSeasonalAnime, GENRES, FORMATS } from "@/lib/anilist";
import { AnimeCard, AnimeCardSkeleton } from "@/components/anime-card";
import { getViewerPreferences } from "@/lib/preferences";
import { canAccessExplicit, filterExplicit, shouldBlur } from "@/lib/content";
import { getRandomQuote } from "@/lib/animechan";
import { QuoteWidget } from "@/components/quote-widget";

type Props = { searchParams: Promise<{ genre?: string; format?: string; sort?: string; q?: string; page?: string }> };

export default async function Home({ searchParams }: Props) {
  const sp = await searchParams;
  const genre = sp.genre || "";
  const format = sp.format || "";
  const q = (sp.q || "").trim();
  const sort = (sp.sort || "TRENDING_DESC") as "TRENDING_DESC" | "POPULARITY_DESC" | "SCORE_DESC" | "START_DATE_DESC";
  const page = Math.max(1, Number(sp.page || "1") || 1);
  const hasFilter = !!(genre || format || q || sp.sort === "SCORE_DESC" || sp.sort === "START_DATE_DESC" || sp.sort === "POPULARITY_DESC");
  const quote = await getRandomQuote();

  return (
    <main>
      <section className="border-b border-[var(--border)] bg-[linear-gradient(180deg,var(--primary-soft)_0%,var(--bg)_100%)]">
        <div className="container-shell py-14 sm:py-20">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg-elev)]/70 px-3 py-1 text-xs font-medium text-[var(--fg-muted)] mb-5">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--primary)]" />
              Ruang tenang untuk pecinta anime
            </p>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-[var(--fg)] leading-[1.1]">
              Temukan anime berikutnya
              <span className="text-[var(--primary)]"> yang kamu suka.</span>
            </h1>
            <p className="mt-4 text-base sm:text-lg text-[var(--fg-muted)] max-w-xl leading-relaxed">
              Jelajahi katalog anime, lihat detail lengkap, cari judul dari screenshot, dan simpan favoritmu di satu tempat.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <Link href="/search" className="btn-primary">
                <Search size={18} />
                Jelajahi Anime
              </Link>
              <Link href="/trace" className="btn-secondary">
                <ScanSearch size={18} />
                Cari dari Screenshot
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="container-shell py-10 space-y-10">
        <QuoteWidget initialQuote={quote} />

        <section className="card-surface p-5">
          <div className="flex items-center gap-2 mb-4">
            <SlidersHorizontal size={18} className="text-[var(--primary)]" />
            <h2 className="text-lg font-semibold text-[var(--fg)]">Filter Anime</h2>
          </div>
          <form action="/" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="lg:col-span-2">
              <label className="block text-xs font-medium text-[var(--fg-muted)] mb-1.5">Cari judul</label>
              <input name="q" defaultValue={q} placeholder="Contoh: Naruto..." className="input-base !py-2.5 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--fg-muted)] mb-1.5">Genre</label>
              <select name="genre" defaultValue={genre} className="input-base !py-2.5 text-sm">
                <option value="">Semua genre</option>
                {GENRES.map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--fg-muted)] mb-1.5">Tipe</label>
              <select name="format" defaultValue={format} className="input-base !py-2.5 text-sm">
                <option value="">Semua tipe</option>
                {FORMATS.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--fg-muted)] mb-1.5">Urutkan</label>
              <select name="sort" defaultValue={sort} className="input-base !py-2.5 text-sm">
                <option value="TRENDING_DESC">Trending</option>
                <option value="POPULARITY_DESC">Terpopuler</option>
                <option value="SCORE_DESC">Skor Tertinggi</option>
                <option value="START_DATE_DESC">Terbaru</option>
              </select>
            </div>
            <div className="sm:col-span-2 lg:col-span-5 flex items-center gap-2 pt-1">
              <button type="submit" className="btn-primary !py-2.5 text-sm">Terapkan Filter</button>
              {hasFilter && <Link href="/" className="btn-secondary !py-2.5 text-sm">Reset</Link>}
            </div>
          </form>
        </section>

        {hasFilter ? (
          <section>
            <div className="flex items-end justify-between gap-4 mb-5">
              <div>
                <h2 className="section-title">Hasil Filter</h2>
                <p className="section-sub text-sm">
                  {[q && `\"${q}\"`, genre, FORMATS.find(f => f.value === format)?.label].filter(Boolean).join(" · ") || "Semua anime"}
                </p>
              </div>
            </div>
            <Suspense key={`${q}-${genre}-${format}-${sort}-${page}`} fallback={<CardGridSkeleton count={12} />}>
              <FilteredList q={q} genre={genre} format={format} sort={sort} page={page} />
            </Suspense>
          </section>
        ) : (
          <>
            <AnimeSection
              title="Sedang Tren"
              subtitle="Anime yang lagi banyak dibicarakan"
              icon={<TrendingUp size={20} className="text-[var(--primary)]" />}
              href="/search?sort=trending"
            >
              <Suspense fallback={<CardGridSkeleton count={10} />}>
                <TrendingList />
              </Suspense>
            </AnimeSection>

            <AnimeSection
              title="Musim Ini"
              subtitle="Rilisan anime musim ini"
              icon={<CalendarDays size={20} className="text-[var(--primary)]" />}
              href="/search?sort=seasonal"
            >
              <Suspense fallback={<CardGridSkeleton count={10} />}>
                <SeasonalList />
              </Suspense>
            </AnimeSection>

            <AnimeSection
              title="Paling Populer"
              subtitle="Anime favorit sepanjang masa"
              icon={<Star size={20} className="text-[var(--primary)]" />}
              href="/search?sort=popular"
            >
              <Suspense fallback={<CardGridSkeleton count={10} />}>
                <PopularList />
              </Suspense>
            </AnimeSection>
          </>
        )}
      </div>
    </main>
  );
}

function AnimeSection({
  title,
  subtitle,
  icon,
  href,
  children,
}: {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  href: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <div className="flex items-end justify-between gap-4 mb-5">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--primary-soft)]">
            {icon}
          </div>
          <div>
            <h2 className="section-title">{title}</h2>
            <p className="section-sub text-sm">{subtitle}</p>
          </div>
        </div>
        <Link href={href} className="hidden sm:inline-flex items-center gap-1.5 text-sm font-medium text-[var(--primary)] hover:text-[var(--primary-strong)]">
          Lihat semua <ArrowRight size={15} />
        </Link>
      </div>
      {children}
      <Link href={href} className="sm:hidden mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--primary)]">
        Lihat semua <ArrowRight size={15} />
      </Link>
    </section>
  );
}

async function FilteredList({ q, genre, format, sort, page }: { q: string; genre: string; format: string; sort: "TRENDING_DESC" | "POPULARITY_DESC" | "SCORE_DESC" | "START_DATE_DESC"; page: number }) {
  const prefs = await getViewerPreferences();
  const includeAdult = canAccessExplicit(prefs);
  let data;
  try {
    data = await getAnimeByFilter({ page, perPage: 24, search: q || undefined, genre: genre || undefined, format: format || undefined, sort, includeAdult });
    data = { ...data, media: filterExplicit(data.media, prefs) };
  } catch {
    return <div className="card-surface p-8 text-center text-[var(--fg-muted)]">Gagal memuat hasil filter. Coba lagi.</div>;
  }
  if (!data.media.length) {
    return <div className="card-surface p-8 text-center text-[var(--fg-muted)]">Tidak ada anime yang cocok dengan filter ini.</div>;
  }
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (genre) params.set("genre", genre);
  if (format) params.set("format", format);
  if (sort) params.set("sort", sort);
  return (
    <>
      <CardGrid anime={data.media} prefs={prefs} />
      <div className="mt-8 flex items-center justify-center gap-3">
        {page > 1 ? <Link href={`/?${new URLSearchParams({ ...Object.fromEntries(params), page: String(page - 1) }).toString()}`} className="btn-secondary !py-2 text-sm">Sebelumnya</Link> : <span className="btn-secondary !py-2 text-sm opacity-40 pointer-events-none">Sebelumnya</span>}
        <span className="text-sm text-[var(--fg-muted)]">
          Halaman <span className="font-medium text-[var(--fg)]">{data.pageInfo.currentPage}</span>
          {!data.pageInfo.hasNextPage ? ` dari ${data.pageInfo.currentPage}` : data.pageInfo.lastPage && data.pageInfo.lastPage <= 50 ? ` dari ${data.pageInfo.lastPage}` : ""}
        </span>
        {data.pageInfo.hasNextPage ? <Link href={`/?${new URLSearchParams({ ...Object.fromEntries(params), page: String(page + 1) }).toString()}`} className="btn-secondary !py-2 text-sm">Berikutnya</Link> : <span className="btn-secondary !py-2 text-sm opacity-40 pointer-events-none">Berikutnya</span>}
      </div>
    </>
  );
}

async function TrendingList() {
  const prefs = await getViewerPreferences();
  const data = await getTrendingAnime(1, 10, canAccessExplicit(prefs));
  return <CardGrid anime={filterExplicit(data.media, prefs)} prefs={prefs} />;
}

async function SeasonalList() {
  const prefs = await getViewerPreferences();
  const data = await getSeasonalAnime(1, 10, canAccessExplicit(prefs));
  return <CardGrid anime={filterExplicit(data.media, prefs)} prefs={prefs} />;
}

async function PopularList() {
  const prefs = await getViewerPreferences();
  const data = await getPopularAnime(1, 10, canAccessExplicit(prefs));
  return <CardGrid anime={filterExplicit(data.media, prefs)} prefs={prefs} />;
}

function CardGrid({ anime, prefs = null }: { anime: Awaited<ReturnType<typeof getTrendingAnime>>["media"]; prefs?: Awaited<ReturnType<typeof getViewerPreferences>> }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
      {anime.map((item) => (
        <AnimeCard key={item.id} anime={item} blur={shouldBlur(item, prefs)} />
      ))}
    </div>
  );
}

function CardGridSkeleton({ count }: { count: number }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <AnimeCardSkeleton key={i} />
      ))}
    </div>
  );
}
