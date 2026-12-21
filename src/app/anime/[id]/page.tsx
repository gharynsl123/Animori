import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Calendar, Clock, Film, PlayCircle, Star, Tv, ArrowLeft } from "lucide-react";
import { getAnimeById, animeTitle, formatStatus } from "@/lib/anilist";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { FavoriteButton } from "@/components/favorite-button";
import { RatingControl } from "@/components/rating-control";
import { ListControls } from "@/components/list-controls";
import { EpisodeRating } from "@/components/episode-rating";
import { getViewerPreferences } from "@/lib/preferences";
import { isHiddenForViewer } from "@/lib/content";
import { getAnimeThemes } from "@/lib/themes";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const anime = await getAnimeById(Number(id));
  if (!anime) return { title: "Anime tidak ditemukan" };
  const title = animeTitle(anime);
  return {
    title: title,
    description: (anime.description || "").replace(/<[^>]*>/g, "").slice(0, 160),
  };
}

export default async function AnimeDetailPage({ params }: Props) {
  const { id } = await params;
  const animeId = Number(id);
  if (!Number.isFinite(animeId)) notFound();

  const anime = await getAnimeById(animeId);
  if (!anime) notFound();

  const prefs = await getViewerPreferences();
  if (isHiddenForViewer(anime, prefs)) notFound();

  const themes = await getAnimeThemes(anime);
  const user = await getSessionUser();
  let isFavorite = false;
  let userRating: number | null = null;
  let avgRating: number | null = null;
  let ratingCount = 0;

  const [ratingAgg] = await Promise.all([
    prisma.rating.aggregate({
      where: { animeId },
      _avg: { score: true },
      _count: { score: true },
    }),
  ]);
  avgRating = ratingAgg._avg.score ? Math.round(ratingAgg._avg.score * 10) / 10 : null;
  ratingCount = ratingAgg._count.score;

  if (user) {
    const [fav, rating] = await Promise.all([
      prisma.favorite.findUnique({ where: { userId_animeId: { userId: user.id, animeId } } }),
      prisma.rating.findUnique({ where: { userId_animeId: { userId: user.id, animeId } } }),
    ]);
    isFavorite = !!fav;
    userRating = rating?.score ?? null;
  }

  const title = animeTitle(anime);
  const cover = anime.coverImage.extraLarge || anime.coverImage.large;
  const banner = anime.bannerImage;
  const description = (anime.description || "Tidak ada deskripsi.").replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]*>/g, "");
  const studio = anime.studios?.nodes?.[0]?.name;
  const meta = [
    { icon: <Tv size={15} />, label: "Format", value: anime.format?.replace(/_/g, " ") },
    { icon: <Film size={15} />, label: "Episode", value: anime.episodes ? `${anime.episodes} episode` : null },
    { icon: <Clock size={15} />, label: "Durasi", value: anime.duration ? `${anime.duration} menit / ep` : null },
    { icon: <Calendar size={15} />, label: "Rilis", value: [anime.season ? formatStatus(anime.season) : null, anime.seasonYear].filter(Boolean).join(" ") || null },
    { icon: <Star size={15} />, label: "Status", value: formatStatus(anime.status) },
  ].filter((m) => m.value);

  return (
    <main>
      <div className="relative h-56 sm:h-72 md:h-80 w-full bg-[var(--bg-muted)] overflow-hidden">
        {banner ? (
          <Image src={banner} alt="" fill priority className="object-cover opacity-70" sizes="100vw" />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[var(--primary-soft)] to-[var(--bg-muted)]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg)] via-[var(--bg)]/30 to-transparent" />
        <div className="container-shell relative h-full">
          <Link href="/search" className="inline-flex items-center gap-1.5 mt-5 rounded-lg bg-[var(--bg-elev)]/80 backdrop-blur px-3 py-2 text-sm text-[var(--fg)] border border-[var(--border)] hover:bg-[var(--bg-elev)]">
            <ArrowLeft size={15} /> Kembali
          </Link>
        </div>
      </div>

      <div className="container-shell -mt-20 sm:-mt-28 relative pb-12">
        <div className="flex flex-col md:flex-row gap-6 md:gap-8">
          <div className="shrink-0 w-44 sm:w-56 mx-auto md:mx-0">
            <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-muted)] shadow-[var(--shadow)]">
              <Image src={cover} alt={title} fill priority sizes="(max-width: 768px) 176px, 224px" className="object-cover" />
            </div>
            <div className="mt-4 space-y-3">
              <FavoriteButton
                animeId={anime.id}
                animeTitle={title}
                animeImage={cover}
                animeScore={anime.averageScore ? anime.averageScore / 10 : null}
                initialFavorite={isFavorite}
                isLoggedIn={!!user}
              />
              <ListControls
                animeId={anime.id}
                animeTitle={title}
                animeImage={cover}
                animeEpisodes={anime.episodes}
                isLoggedIn={!!user}
              />
              <a
                href={`https://myanimelist.net/anime/${anime.id}`}
                target="_blank"
                rel="noreferrer"
                className="btn-secondary w-full text-sm"
              >
                Lihat di MAL
              </a>
            </div>
          </div>

          <div className="flex-1 min-w-0 pt-2 md:pt-10">
            <div className="flex flex-wrap gap-2 mb-3">
              {anime.format && <span className="chip">{anime.format.replace(/_/g, " ")}</span>}
              {anime.status && <span className="chip">{formatStatus(anime.status)}</span>}
              {anime.seasonYear && <span className="chip">{anime.seasonYear}</span>}
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--fg)] leading-tight">{title}</h1>
            {anime.title.native && (
              <p className="mt-1 text-base text-[var(--fg-muted)]">{anime.title.native}</p>
            )}
            {anime.title.romaji && anime.title.english && anime.title.romaji !== anime.title.english && (
              <p className="mt-0.5 text-sm text-[var(--fg-muted)]">{anime.title.romaji}</p>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-4 gap-y-2">
              {anime.averageScore != null && (
                <div className="flex items-center gap-2">
                  <div className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--primary-soft)] px-3 py-1.5">
                    <Star size={16} className="fill-[var(--primary)] text-[var(--primary)]" />
                    <span className="font-bold text-[var(--primary-strong)]">{(anime.averageScore / 10).toFixed(1)}</span>
                  </div>
                  <span className="text-sm text-[var(--fg-muted)]">Skor AniList</span>
                </div>
              )}
              {studio && <span className="text-sm text-[var(--fg-muted)]">Studio <span className="font-medium text-[var(--fg)]">{studio}</span></span>}
            </div>

            <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 gap-3">
              {meta.map((m) => (
                <div key={m.label} className="rounded-xl border border-[var(--border)] bg-[var(--bg-elev)] px-4 py-3">
                  <div className="flex items-center gap-2 text-[var(--fg-muted)] text-xs mb-1">
                    {m.icon}
                    <span>{m.label}</span>
                  </div>
                  <p className="text-sm font-medium text-[var(--fg)]">{m.value}</p>
                </div>
              ))}
            </div>

            <div className="mt-8">
              <h2 className="text-lg font-semibold text-[var(--fg)] mb-2">Sinopsis</h2>
              <p className="text-[var(--fg-muted)] leading-relaxed whitespace-pre-line text-sm sm:text-base">{description}</p>
            </div>

            {anime.genres?.length > 0 && (
              <div className="mt-6">
                <h2 className="text-sm font-semibold text-[var(--fg)] mb-2">Genre</h2>
                <div className="flex flex-wrap gap-2">
                  {anime.genres.map((g) => (
                    <Link
                      key={g}
                      href={`/?genre=${encodeURIComponent(g)}`}
                      className="rounded-full border border-[var(--border)] bg-[var(--bg-elev)] px-3 py-1.5 text-xs text-[var(--fg-muted)] hover:bg-[var(--bg-muted)] hover:text-[var(--fg)]"
                    >
                      {g}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {themes.source === "jikan" ? (
              <div className="mt-6 space-y-5">
                {themes.openings.length > 0 && (
                  <div>
                    <h2 className="text-sm font-semibold text-[var(--fg)] mb-2">Tema Pembuka</h2>
                    <ol className="space-y-1.5">
                      {themes.openings.map((song, i) => (
                        <li key={`${song}-${i}`} className="text-sm text-[var(--fg-muted)]">
                          <span className="mr-2 font-medium text-[var(--primary)]">{i + 1}.</span>{song}
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
                {themes.endings.length > 0 && (
                  <div>
                    <h2 className="text-sm font-semibold text-[var(--fg)] mb-2">Tema Penutup</h2>
                    <ol className="space-y-1.5">
                      {themes.endings.map((song, i) => (
                        <li key={`${song}-${i}`} className="text-sm text-[var(--fg-muted)]">
                          <span className="mr-2 font-medium text-[var(--primary)]">{i + 1}.</span>{song}
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
              </div>
            ) : themes.tags.length > 0 ? (
              <div className="mt-6">
                <h2 className="text-sm font-semibold text-[var(--fg)] mb-2">Tema / Tag</h2>
                <div className="flex flex-wrap gap-2">
                  {themes.tags.map((t) => (
                    <span key={t} className="rounded-full border border-[var(--border)] bg-[var(--bg-elev)] px-3 py-1.5 text-xs text-[var(--fg-muted)]">{t}</span>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="mt-8 rounded-2xl border border-[var(--border)] bg-[var(--bg-elev)] p-5">
              <h2 className="text-lg font-semibold text-[var(--fg)]">Rating Komunitas Animori</h2>
              <p className="text-sm text-[var(--fg-muted)] mt-1">
                {ratingCount > 0
                  ? `Rata-rata ${avgRating} / 10 dari ${ratingCount} rating`
                  : "Belum ada rating. Jadi yang pertama!"}
              </p>
              <div className="mt-4">
                <RatingControl animeId={anime.id} animeTitle={title} animeImage={cover} initialRating={userRating} isLoggedIn={!!user} />
              </div>
            </div>

            <EpisodeRating animeId={anime.id} animeTitle={title} totalEpisodes={anime.episodes} isLoggedIn={!!user} />

            <div className="mt-8">
              <h2 className="text-lg font-semibold text-[var(--fg)] mb-3">Tonton</h2>
              {anime.trailer?.site === "youtube" && anime.trailer.id ? (
                <div className="space-y-3">
                  <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-[var(--border)] bg-black">
                    <iframe
                      src={`https://www.youtube.com/embed/${anime.trailer.id}`}
                      title={`Trailer ${title}`}
                      className="absolute inset-0 h-full w-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                  <p className="text-xs text-[var(--fg-muted)]">
                    Trailer resmi (YouTube). Untuk streaming penuh, cek platform legal yang tersedia di region-mu.
                  </p>
                </div>
              ) : (
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-muted)] p-5">
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]">
                      <PlayCircle size={18} />
                    </div>
                    <div>
                      <p className="font-medium text-[var(--fg)]">Trailer/streaming tidak tersedia di sini</p>
                      <p className="text-sm text-[var(--fg-muted)] mt-1">
                        Kami belum menemukan trailer untuk anime ini. Untuk menonton secara legal, coba cari di platform streaming resmi.
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <a
                          href={`https://www.youtube.com/results?search_query=${encodeURIComponent(title + " anime trailer")}`}
                          target="_blank"
                          rel="noreferrer"
                          className="btn-secondary !py-2 !px-3 text-xs"
                        >
                          Cari Trailer di YouTube
                        </a>
                        <a
                          href={`https://www.google.com/search?q=${encodeURIComponent("nonton " + title + " legal streaming")}`}
                          target="_blank"
                          rel="noreferrer"
                          className="btn-secondary !py-2 !px-3 text-xs"
                        >
                          Cari Platform Legal
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
