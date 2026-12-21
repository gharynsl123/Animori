import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, Search, ScanSearch, TrendingUp, CalendarDays, Star } from "lucide-react";
import { getTrendingAnime, getPopularAnime, getSeasonalAnime } from "@/lib/anilist";
import { AnimeCard, AnimeCardSkeleton } from "@/components/anime-card";

export default function Home() {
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

      <div className="container-shell py-10 space-y-14">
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

async function TrendingList() {
  const data = await getTrendingAnime(1, 10);
  return <CardGrid anime={data.media} />;
}

async function SeasonalList() {
  const data = await getSeasonalAnime(1, 10);
  return <CardGrid anime={data.media} />;
}

async function PopularList() {
  const data = await getPopularAnime(1, 10);
  return <CardGrid anime={data.media} />;
}

function CardGrid({ anime }: { anime: Awaited<ReturnType<typeof getTrendingAnime>>["media"] }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
      {anime.map((item) => (
        <AnimeCard key={item.id} anime={item} />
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
